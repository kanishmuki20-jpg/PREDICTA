
function validateSchema(req, res, next) {
    const { name, email, department, age } = req.body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof department !== "string" ||
        isNaN(Number(age))
    ) {
        return res.status(400).json({
            message: "Invalid input"
        });
    }

    if (
        name.trim() === "" ||
        email.trim() === "" ||
        department.trim() === "" ||
        Number(age) < 18 ||
        Number(age) > 50
    ) {
        return res.status(400).json({
            message: "Invalid input"
        });
    }

    next();
}

export default validateSchema;
