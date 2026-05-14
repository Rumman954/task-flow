import { useState } from "react";

export function TaskForm({
  onSubmit,
  submitLabel = "Add task",
  submitting = false,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a title for your task.");
      return;
    }
    setError("");
    try {
      await onSubmit(
        { title: trimmed, description: description.trim() || undefined },
        {
          onSuccess: () => {
            setTitle("");
            setDescription("");
          },
        }
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit} noValidate>
      <h2 className="card__title">New task</h2>
      <label className="field">
        <span className="field__label">Title</span>
        <input
          className="field__input"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          placeholder="What needs doing?"
          autoComplete="off"
        />
      </label>
      <label className="field">
        <span className="field__label">Description (optional)</span>
        <textarea
          className="field__input field__input--multiline"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Extra context…"
          rows={3}
        />
      </label>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        className="btn btn--primary"
        disabled={submitting}
      >
        {submitLabel}
      </button>
    </form>
  );
}
