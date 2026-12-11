import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { delimiter, join } from "node:path";
import mongoose from "mongoose";
import { jest } from "@jest/globals";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "predicta-jest-test-secret";

const testDatabaseName = "predicta_jest_test";

function findLocalMongoBinary() {
    const executable = process.platform === "win32" ? "mongod.exe" : "mongod";
    const candidates = [];

    if (process.env.MONGOMS_SYSTEM_BINARY) {
        candidates.push(process.env.MONGOMS_SYSTEM_BINARY);
    }

    const pathVariable = process.env.PATH || process.env.Path || "";
    candidates.push(...pathVariable.split(delimiter)
        .filter(Boolean)
        .map(directory => join(directory, executable)));

    if (process.platform === "win32" && process.env.ProgramFiles) {
        const installRoot = join(process.env.ProgramFiles, "MongoDB", "Server");
        if (existsSync(installRoot)) {
            const versions = readdirSync(installRoot).sort().reverse();
            candidates.push(...versions.map(version =>
                join(installRoot, version, "bin", executable)
            ));
        }
    }

    for (const candidate of candidates) {
        if (!existsSync(candidate)) {
            continue;
        }

        const output = execFileSync(candidate, ["--version"], { encoding: "utf8" });
        const version = output.match(/db version v(\d+\.\d+\.\d+)/i)?.[1];
        if (version) {
            return { path: candidate, version };
        }
    }

    return null;
}

function getTestDatabaseUri() {
    const uri = process.env.MONGO_TEST_URI;
    if (!uri) {
        throw new Error(
            `No local mongod binary found. Install MongoDB or set MONGO_TEST_URI to a dedicated ${testDatabaseName} database.`
        );
    }

    const databaseName = decodeURIComponent(new URL(uri).pathname.slice(1));
    if (databaseName !== testDatabaseName) {
        throw new Error(
            `MONGO_TEST_URI must target the dedicated ${testDatabaseName} database.`
        );
    }

    return uri;
}

jest.unstable_mockModule("../utils/uploadToCloudinary.js", () => ({
    uploadToCloudinary: jest.fn().mockResolvedValue({
        secure_url: "https://example.test/task.png",
        public_id: "jest/task"
    })
}));

jest.unstable_mockModule("../controllers/aiController.js", () => ({
    askAI: jest.fn()
}));

jest.unstable_mockModule("../utils/logger.js", () => ({
    default: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn()
    }
}));

const { app } = await import("../server.js");
const { default: User } = await import("../models/User.js");
const { default: Task } = await import("../models/Task.js");

let mongoServer;
let usingMemoryServer = false;

const registration = {
    name: "Test User",
    email: "test@example.test",
    password: "correct-horse-battery"
};

const taskPayload = userId => ({
    title: "Quarterly forecast",
    description: "Prepare the quarterly forecast",
    status: "Pending",
    user: userId.toString()
});

beforeAll(async () => {
    const localMongo = findLocalMongoBinary();

    if (localMongo) {
        mongoServer = new MongoMemoryServer({
            binary: {
                systemBinary: localMongo.path,
                version: localMongo.version
            },
            instance: { dbName: testDatabaseName }
        });
        usingMemoryServer = true;
        await mongoServer.start();
        await mongoose.connect(mongoServer.getUri(), { dbName: testDatabaseName });
        return;
    }

    await mongoose.connect(getTestDatabaseUri());
});

beforeEach(async () => {
    await Promise.all([
        User.deleteMany({}),
        Task.deleteMany({})
    ]);
});

afterAll(async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.dropDatabase();
        }
    } finally {
        try {
            await mongoose.disconnect();
        } finally {
            if (usingMemoryServer && mongoServer) {
                await mongoServer.stop();
            }
        }
    }
});

describe("Authentication APIs", () => {
    test("registers a user", async () => {
        const response = await request(app)
            .post("/api/users/register")
            .send(registration)
            .expect(201);

        expect(response.body).toMatchObject({
            success: true,
            message: "Registration successful",
            user: {
                name: registration.name,
                email: registration.email
            }
        });
        expect(response.body.user.id).toBeDefined();
        await expect(User.findOne({ email: registration.email })).resolves.toBeTruthy();
    });

    test("logs in a registered user", async () => {
        await request(app)
            .post("/api/users/register")
            .send(registration)
            .expect(201);

        const response = await request(app)
            .post("/api/users/login")
            .send({
                email: registration.email,
                password: registration.password
            })
            .expect(200);

        expect(response.body).toMatchObject({
            success: true,
            message: "Login successful"
        });
        expect(response.headers["set-cookie"][0]).toMatch(/^token=/);
    });

    test("rejects invalid login credentials", async () => {
        await request(app)
            .post("/api/users/register")
            .send(registration)
            .expect(201);

        const response = await request(app)
            .post("/api/users/login")
            .send({
                email: registration.email,
                password: "incorrect-password"
            })
            .expect(401);

        expect(response.body.message).toBe("Invalid email or password");
    });

    test("denies profile access without a token", async () => {
        const response = await request(app)
            .get("/api/users/profile")
            .expect(401);

        expect(response.body.message).toBe("Please login first");
    });

    test("allows profile access with a valid token", async () => {
        await request(app)
            .post("/api/users/register")
            .send(registration)
            .expect(201);

        const login = await request(app)
            .post("/api/users/login")
            .send({
                email: registration.email,
                password: registration.password
            })
            .expect(200);

        const response = await request(app)
            .get("/api/users/profile")
            .set("Cookie", login.headers["set-cookie"][0])
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.user.email).toBe(registration.email);
        expect(response.body.user.password).toBeUndefined();
    });
});

describe("Task CRUD APIs", () => {
    let authenticatedClient;
    let authenticatedUser;

    beforeEach(async () => {
        authenticatedClient = request.agent(app);
        await authenticatedClient
            .post("/api/users/register")
            .send(registration)
            .expect(201);
        await authenticatedClient
            .post("/api/users/login")
            .send({
                email: registration.email,
                password: registration.password
            })
            .expect(200);
        authenticatedUser = await User.findOne({ email: registration.email });
    });

    test("denies task access without a token", async () => {
        await request(app)
            .get("/api/tasks")
            .expect(401);
    });

    test("creates a task", async () => {
        const payload = taskPayload(authenticatedUser._id);
        const response = await authenticatedClient
            .post("/api/tasks")
            .send(payload)
            .expect(201);

        expect(response.body).toMatchObject({
            title: payload.title,
            description: payload.description,
            status: payload.status
        });
        expect(response.body._id).toBeDefined();
    });

    test("gets all tasks", async () => {
        const task = await Task.create(taskPayload(authenticatedUser._id));

        const response = await authenticatedClient
            .get("/api/tasks")
            .expect(200);

        expect(response.body).toHaveLength(1);
        expect(response.body[0]._id).toBe(task.id);
    });

    test("gets a task by ID", async () => {
        const task = await Task.create(taskPayload(authenticatedUser._id));

        const response = await authenticatedClient
            .get(`/api/tasks/${task.id}`)
            .expect(200);

        expect(response.body._id).toBe(task.id);
        expect(response.body.title).toBe(task.title);
    });

    test("updates a task", async () => {
        const task = await Task.create(taskPayload(authenticatedUser._id));

        const response = await authenticatedClient
            .put(`/api/tasks/${task.id}`)
            .send({ title: "Updated forecast", status: "In Progress" })
            .expect(200);

        expect(response.body).toMatchObject({
            _id: task.id,
            title: "Updated forecast",
            status: "In Progress"
        });
    });

    test("deletes a task", async () => {
        const task = await Task.create(taskPayload(authenticatedUser._id));

        const response = await authenticatedClient
            .delete(`/api/tasks/${task.id}`)
            .expect(200);

        expect(response.body.message).toBe("Task deleted successfully");
        await expect(Task.findById(task.id)).resolves.toBeNull();
    });
});
