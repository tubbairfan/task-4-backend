import Comment from "../models/Comment.js";

export const addComment = async (req, res) => {
  const { text, postId } = req.body;

  const comment = await Comment.create({
    text,
    post: postId,
    user: req.user._id,
  });

  const populatedComment = await comment.populate(
    "user",
    "name username avatar"
  );

  res.status(201).json(populatedComment);
};

export const getCommentsByPost = async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate("user", "name username avatar")
    .sort({ createdAt: -1 });

  res.json(comments);
};

export const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  // only comment owner or admin
  if (
    comment.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "Not authorized" });
  }

  await comment.deleteOne();
  res.json({ message: "Comment deleted" });
};
