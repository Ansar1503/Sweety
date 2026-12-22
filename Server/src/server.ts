import express from "express";
import cors from "cors";
import "dotenv/config";
import router from "./routes/AuthRoute.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors({
    origin: "*"
}
));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/auth", router)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});