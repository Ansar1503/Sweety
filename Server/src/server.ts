import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors(
));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        message: "Server is running"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});