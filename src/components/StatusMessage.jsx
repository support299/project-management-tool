export function StatusMessage({ error, success }) {
  if (error) {
    return <p className="error">{error}</p>;
  }

  if (success) {
    return <p className="success">{success}</p>;
  }

  return null;
}
