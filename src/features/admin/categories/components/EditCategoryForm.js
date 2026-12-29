import { useState } from "react";
import { API_BASE_URL } from "../../../../services/api/apiConfig";

function EditCategoryForm({ category, token, onSaved, onCancel }) {
  const [name, setName] = useState(category.name || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/${category.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: name.trim() }),
        },
      );
      if (!response.ok) throw new Error("Cập nhật thể loại thất bại.");
      onSaved();
    } catch (requestError) {
      setError(requestError.message || "Không thể lưu thể loại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="customer-form customer-edit-page-form" onSubmit={submit}>
      <div className="admin-form-heading">
        <div>
          <h2>Cập nhật thể loại</h2>
          <p>Thay đổi tên hiển thị của thể loại.</p>
        </div>
      </div>
      <div className="customer-fields payment-method-fields">
        <label>
          Tên thể loại
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength="255"
            autoFocus
          />
        </label>
      </div>
      {error && (
        <p className="admin-list-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-form-actions">
        <button className="secondary-button" type="button" onClick={onCancel}>
          Hủy
        </button>
        <button className="primary-button" disabled={saving}>
          {saving ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}

export default EditCategoryForm;
