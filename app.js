require("dotenv").config()
const express = require('express')
const app = express()
const fileUpload = require("express-fileupload")
const path = require("node:path")

const PORT = process.env.PORT || 3000

// Middlewares
app.use("/resources", express.static(path.join(__dirname, "/uploads")))

app.use(fileUpload({
    createParentPath: true,
    limits: { fileSize: 10 * 1024 * 1024 },
    preserveExtension: true,
}))

app.post("/upload/avatar/:userId", async (req, res) => {
    const { files } = req
    const { userId } = req.params

    try {
        if (!files || !files.avatar) {
            throw new Error("No hay ningun archivo")
        }

        const extension = files.avatar.name.split(".").pop().toLowerCase()
        const permitidas = ["png", "jpg", "jpeg"]

        if (!permitidas.includes(extension)) {
            return res.status(400).json({
                ok: false,
                error: `Extension no permitida. Usa: ${permitidas.join(", ")}`
            })
        }

        const filePath = path.join(__dirname, "/uploads/avatars", `${userId}.${extension}`)

        await files.avatar.mv(filePath)

        res.json({
            ok: true,
            mensaje: "Avatar subido exitosamente!"
        })

    } catch (error) {
        console.log(error)
        if (error.code === "ETOOBIG" || (error.message && error.message.includes("File size limit"))) {
            return res.status(413).json({ ok: false, error: "El archivo excede el límite de 10MB." })
        }

        res.status(500).json({
            ok: false
        })
    }
})

app.listen(PORT, () => {
    console.log(`APP running on http://localhost:${PORT}`)
})