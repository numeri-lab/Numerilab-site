import { Router } from "express";
import { getPublications, getPublicationBySlug } from "../services/sanity.service.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await getPublications();
    res.setHeader("Cache-Control", "public, max-age=60");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const result = await getPublicationBySlug(req.params.slug);
    if (!result) {
      return res.status(404).json({ error: "Article introuvable" });
    }
    res.setHeader("Cache-Control", "public, max-age=60");
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
