import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, X, Plus, Edit2, Trash2, Check } from "lucide-react";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import {
  Container,
  Button,
  Label,
  Input,
  Select,
  colors,
} from "../GlobalStyles";
import styled from "styled-components";
const MaxWidthContainer = styled.div`
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  color: ${colors.textMain};
`;

const Header = styled.div`
  margin-bottom: 20px;
`;

const Card = styled.div`
  background: ${colors.surface};
  border-radius: 10px;
  border: 1px solid ${colors.border};
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px 16px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Required = styled.span`
  color: ${colors.danger};
  margin-left: 2px;
`;

const ActionSection = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 8px;
`;

const PrimaryButton = styled(Button)`
  background: ${colors.primary};
  &:hover {
    background: ${colors.primaryDark};
  }
`;

const SecondaryButton = styled(Button)`
  background: ${colors.textMuted};
  &:hover {
    background: #475569;
  }
`;

// ── Mini Modal overlay for embedded use ──────────────────────────────────────
const MiniOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1600;
`;

const MiniBox = styled.div`
  background: white;
  border-radius: 10px;
  width: 460px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  overflow: hidden;
`;

const MiniHead = styled.div`
  background: ${colors.tabBg};
  padding: 12px 16px;
  border-bottom: 1px solid ${colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const MiniTitle = styled.h3`
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: ${colors.primary};
`;

const MiniBody = styled.div`
  padding: 20px 16px;
`;

const MiniFooter = styled.div`
  padding: 10px 16px;
  border-top: 1px solid ${colors.border};
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  background: #f8fafc;
`;

const CloseBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: ${colors.textMuted};
  display: flex;
  align-items: center;
  border-radius: 4px;
  padding: 2px;
  &:hover {
    background: ${colors.border};
    color: ${colors.textMain};
  }
`;

const CategorySelectRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
`;

const AddCategoryBtn = styled.button`
  height: 34px;
  width: 34px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid ${colors.primary};
  background: ${colors.primary};
  color: #ffffff;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.15s ease;
  &:hover {
    background: ${colors.primaryDark};
  }
  &:active {
    transform: scale(0.96);
  }
`;

// ── Category CRUD Modal ──────────────────────────────────────────────────────
const CatOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1700;
`;

const CatBox = styled.div`
  background: white;
  border-radius: 10px;
  width: 92%;
  max-width: 480px;
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.28);
  overflow: hidden;
`;

const CatAddRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 14px;
`;

const CatListContainer = styled.div`
  border: 1px solid ${colors.border};
  border-radius: 8px;
  overflow-y: auto;
  max-height: 300px;
`;

const CatTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.84rem;
  th {
    background: ${colors.tabBg};
    color: ${colors.textMain};
    font-weight: 700;
    font-size: 0.74rem;
    text-transform: uppercase;
    padding: 8px 10px;
    text-align: left;
    border-bottom: 1px solid ${colors.border};
    position: sticky;
    top: 0;
  }
  td {
    padding: 8px 10px;
    border-bottom: 1px solid #eef2f7;
    vertical-align: middle;
  }
  tbody tr:last-child td {
    border-bottom: none;
  }
  tbody tr:hover {
    background: #f8fafc;
  }
`;

const IconActionBtn = styled.button`
  background: none;
  border: 1px solid ${(p) => p.$borderColor || colors.border};
  color: ${(p) => p.$color || colors.textMain};
  border-radius: 5px;
  padding: 4px 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;
  &:hover {
    background: ${(p) => p.$hoverBg || "#f1f5f9"};
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CategoryManagerModal = ({
  isOpen,
  onClose,
  categories,
  loading,
  hmsUrl,
  onRefresh,
  onCategoryCreated,
  onCategoryUpdated,
  onCategoryDeleted,
}) => {
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  if (!isOpen) return null;

  const handleAdd = async () => {
    const trimmed = newName.trim().toUpperCase();
    if (!trimmed) {
      toast.error("Please enter a category name");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest(`${hmsUrl}velavan_categories/`, "POST", {
        category_name: trimmed,
      });
      if (res.success) {
        toast.success("Category added successfully");
        setNewName("");
        const createdName = res.data?.data?.category_name || trimmed;
        await onRefresh();
        if (onCategoryCreated) onCategoryCreated(createdName);
      } else {
        toast.error(
          res.data?.message || res.error || "Failed to create category",
        );
      }
    } catch (err) {
      console.error("Create category error:", err);
      toast.error("Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat.category_id);
    setEditingName(cat.category_name || "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleSaveEdit = async (cat) => {
    const trimmed = editingName.trim().toUpperCase();
    if (!trimmed) {
      toast.error("Category name cannot be empty");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest(
        `${hmsUrl}velavan_categories/${cat.category_id}/`,
        "PUT",
        { category_name: trimmed },
      );
      if (res.success) {
        toast.success("Category updated successfully");
        const updatedName = res.data?.data?.category_name || trimmed;
        setEditingId(null);
        setEditingName("");
        await onRefresh();
        if (onCategoryUpdated) {
          onCategoryUpdated(cat.category_name, updatedName);
        }
      } else {
        toast.error(
          res.data?.message || res.error || "Failed to update category",
        );
      }
    } catch (err) {
      console.error("Update category error:", err);
      toast.error("Failed to update category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    if (
      !window.confirm(
        `Are you sure you want to delete category "${cat.category_name}"?`,
      )
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest(
        `${hmsUrl}velavan_categories/${cat.category_id}/`,
        "DELETE",
      );
      if (res.success) {
        toast.success("Category deleted successfully");
        if (editingId === cat.category_id) {
          handleCancelEdit();
        }
        await onRefresh();
        if (onCategoryDeleted) onCategoryDeleted(cat.category_name);
      } else {
        toast.error(
          res.data?.message || res.error || "Failed to delete category",
        );
      }
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error("Failed to delete category");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CatOverlay onClick={onClose}>
      <CatBox onClick={(e) => e.stopPropagation()}>
        <MiniHead>
          <MiniTitle>Manage Categories</MiniTitle>
          <CloseBtn type="button" onClick={onClose}>
            <X size={18} />
          </CloseBtn>
        </MiniHead>

        <MiniBody>
          <Label style={{ marginBottom: 6 }}>Add New Category</Label>
          <CatAddRow>
            <Input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAdd();
                }
              }}
              placeholder="e.g. DRUG, IMPLANT, SURGICAL"
              disabled={submitting}
              autoFocus
            />
            <PrimaryButton
              type="button"
              onClick={handleAdd}
              disabled={submitting}
              style={{ height: 34, padding: "0 14px", whiteSpace: "nowrap" }}
            >
              <Plus size={15} /> Add
            </PrimaryButton>
          </CatAddRow>

          <CatListContainer>
            <CatTable>
              <thead>
                <tr>
                  <th style={{ width: 65 }}>ID</th>
                  <th>Category Name</th>
                  <th style={{ width: 95, textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={3}
                      style={{
                        textAlign: "center",
                        padding: 20,
                        color: colors.textMuted,
                      }}
                    >
                      Loading categories...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      style={{
                        textAlign: "center",
                        padding: 20,
                        color: colors.textMuted,
                      }}
                    >
                      No categories found. Add your first category above.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => {
                    const isEditing = editingId === cat.category_id;
                    return (
                      <tr key={cat.category_id}>
                        <td style={{ fontWeight: 600, color: colors.textMuted }}>
                          {cat.category_id}
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {isEditing ? (
                            <Input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleSaveEdit(cat);
                                } else if (e.key === "Escape") {
                                  handleCancelEdit();
                                }
                              }}
                              disabled={submitting}
                              autoFocus
                              style={{ height: 30 }}
                            />
                          ) : (
                            cat.category_name
                          )}
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 6,
                            }}
                          >
                            {isEditing ? (
                              <>
                                <IconActionBtn
                                  type="button"
                                  $color="#16a34a"
                                  $borderColor="#bbf7d0"
                                  $hoverBg="#f0fdf4"
                                  onClick={() => handleSaveEdit(cat)}
                                  disabled={submitting}
                                  title="Save"
                                >
                                  <Check size={14} />
                                </IconActionBtn>
                                <IconActionBtn
                                  type="button"
                                  $color={colors.textMuted}
                                  onClick={handleCancelEdit}
                                  disabled={submitting}
                                  title="Cancel"
                                >
                                  <X size={14} />
                                </IconActionBtn>
                              </>
                            ) : (
                              <>
                                <IconActionBtn
                                  type="button"
                                  $color="#2563eb"
                                  $borderColor="#bfdbfe"
                                  $hoverBg="#eff6ff"
                                  onClick={() => handleStartEdit(cat)}
                                  disabled={submitting}
                                  title="Edit category"
                                >
                                  <Edit2 size={14} />
                                </IconActionBtn>
                                <IconActionBtn
                                  type="button"
                                  $color={colors.danger}
                                  $borderColor="#fecaca"
                                  $hoverBg="#fef2f2"
                                  onClick={() => handleDelete(cat)}
                                  disabled={submitting}
                                  title="Delete category"
                                >
                                  <Trash2 size={14} />
                                </IconActionBtn>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </CatTable>
          </CatListContainer>
        </MiniBody>

        <MiniFooter>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>
        </MiniFooter>
      </CatBox>
    </CatOverlay>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Shared form logic extracted so both modes use the same code
// ─────────────────────────────────────────────────────────────────────────────
const ItemForm = ({ onSuccess, onCancel, isModal = false }) => {
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    itemName: "",
    hsn: "",
    category: "",
  });
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const res = await apiRequest(`${HMSURL}velavan_categories/`, "GET");
      if (res.success && Array.isArray(res.data?.data)) {
        setCategories(res.data.data);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error("Fetch categories error:", error);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, [HMSURL]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    const missingFields = Object.entries({
      itemName: "Item Name",
      hsn: "HSN Code",
      category: "Category",
    })
      .filter(([field]) => !formData[field] || formData[field].trim() === "")
      .map(([_, label]) => label);

    if (missingFields.length > 0) {
      toast.error(`Please fill in: ${missingFields.join(", ")}`);
      return;
    }

    try {
      const result = await apiRequest(
        `${HMSURL}velavan_create_item/`,
        "POST",
        formData,
      );
      if (result.success) {
        toast.success("Item added successfully!");
        setFormData({ itemName: "", hsn: "", category: "" }); // reset for next entry
        if (onSuccess) onSuccess(result.data); // pass new item back
      } else {
        setErrorMsg(result.error || result.message || "Unknown error occurred");
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <>
      <FormGrid style={{ gridTemplateColumns: "1fr 1fr" }}>
        <FormGroup>
          <Label>
            Item Name <Required>*</Required>
          </Label>
          <Input
            type="text"
            name="itemName"
            value={formData.itemName}
            onChange={handleInputChange}
            placeholder="Enter item name"
          />
        </FormGroup>
        <FormGroup>
          <Label>
            HSN <Required>*</Required>
          </Label>
          <Input
            type="text"
            name="hsn"
            value={formData.hsn}
            onChange={handleInputChange}
            placeholder="Enter HSN code"
          />
        </FormGroup>
        <FormGroup>
          <Label>
            Category <Required>*</Required>
          </Label>
          <CategorySelectRow>
            <Select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              disabled={categoriesLoading}
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select category"}
              </option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_name}>
                  {cat.category_name}
                </option>
              ))}
            </Select>
            <AddCategoryBtn
              type="button"
              onClick={() => setShowCategoryModal(true)}
              title="Add / Manage Categories"
            >
              <Plus size={16} />
            </AddCategoryBtn>
          </CategorySelectRow>
        </FormGroup>
      </FormGrid>

      {errorMsg && (
        <div
          style={{
            background: "#fee2e2",
            border: "1px solid #fca5a5",
            color: "#dc2626",
            borderRadius: "8px",
            padding: "10px 16px",
            marginTop: "12px",
            fontSize: "0.85rem",
          }}
        >
          ⚠️ {errorMsg}
        </div>
      )}

      <ActionSection style={{ marginTop: 16 }}>
        <SecondaryButton type="button" onClick={onCancel}>
          <X size={16} /> {isModal ? "Close" : "Cancel"}
        </SecondaryButton>
        <PrimaryButton type="button" onClick={handleSubmit}>
          <Save size={16} /> Save Item
        </PrimaryButton>
      </ActionSection>

      <CategoryManagerModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        categories={categories}
        loading={categoriesLoading}
        hmsUrl={HMSURL}
        onRefresh={fetchCategories}
        onCategoryCreated={(createdName) => {
          setErrorMsg("");
          setFormData((prev) => ({ ...prev, category: createdName }));
        }}
        onCategoryUpdated={(oldName, newName) => {
          setFormData((prev) =>
            prev.category === oldName ? { ...prev, category: newName } : prev,
          );
        }}
        onCategoryDeleted={(deletedName) => {
          setFormData((prev) =>
            prev.category === deletedName ? { ...prev, category: "" } : prev,
          );
        }}
      />
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Mini Modal — used from Invoice.js via: <AddItemMiniModal onClose={...} onSuccess={...} />
// ─────────────────────────────────────────────────────────────────────────────
export const AddItemMiniModal = ({ onClose, onSuccess }) => (
  <MiniOverlay onClick={onClose}>
    <MiniBox onClick={(e) => e.stopPropagation()}>
      <MiniHead>
        <MiniTitle>Add New Item</MiniTitle>
        <CloseBtn onClick={onClose}>
          <X size={18} />
        </CloseBtn>
      </MiniHead>
      <MiniBody>
        <ItemForm
          isModal
          onSuccess={(newItem) => {
            if (onSuccess) onSuccess(newItem); // refresh items list in parent
            // do NOT close — stay open for next entry
          }}
          onCancel={onClose}
        />
      </MiniBody>
    </MiniBox>
  </MiniOverlay>
);

// ─────────────────────────────────────────────────────────────────────────────
// Full page — used when navigating to /AddVelavanItems directly
// ─────────────────────────────────────────────────────────────────────────────
const AddVelavanItems = () => {
  const navigate = useNavigate();
  return (
    <Container>
      <MaxWidthContainer>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <SecondaryButton
            onClick={() => navigate(-1)}
            style={{ marginRight: "16px", width: "auto" }}
          >
            <ArrowLeft size={16} /> Back
          </SecondaryButton>
        </div>
        <Header>
          <Title>Add New Item</Title>
        </Header>
        <Card>
          <ItemForm
            onSuccess={() => navigate(-1)}
            onCancel={() => navigate(-1)}
          />
        </Card>
      </MaxWidthContainer>
    </Container>
  );
};

export default AddVelavanItems;
