import { Router, type IRouter, type Request, type Response } from "express";
import path from "path";
import fs from "fs";

const router: IRouter = Router();

// Try both possible paths - monorepo root and artifact dir
const possibleDirs = [
  path.resolve(process.cwd(), "public/images"),
  path.resolve(process.cwd(), "artifacts/api-server/public/images"),
  "/home/runner/workspace/artifacts/api-server/public/images",
];

const imagesDir = possibleDirs.find(dir => fs.existsSync(dir)) || possibleDirs[2];

router.get("/:filename", (req: Request, res: Response) => {
  const { filename } = req.params;
  const safeName = path.basename(filename);
  const filePath = path.join(imagesDir, safeName);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Image not found", path: filePath, cwd: process.cwd() });
  }

  return res.sendFile(filePath);
});

export default router;
