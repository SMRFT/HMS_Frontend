import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import apiRequest from '../../Auth/apiRequest';
import * as XLSX from 'xlsx';
import ReactSelect from 'react-select';
import { 
    FileText, Plus, Search, Calendar, RefreshCw, Printer, 
    CheckCircle, X, Download, Trash2, Building2, ShoppingBag, Eye, MapPin, CreditCard, Hash,
    Pencil, CheckCheck
} from 'lucide-react';
import {
    PageWrapper,
    Container,
    ControlsContainer,
    Input,
    Select,
    Button,
    TableWrapper,
    Table,
    Th,
    Td,
    Tr,
    ModalOverlay,
    ModalContainer,
    ModalHeader,
    ModalTitle,
    ModalBody,
    CloseButton,
    colors
} from '../GlobalStyles';
import { PO_LOGO_BASE64, PO_SIGN_BASE64 } from './poAssets';

const customSelectStyles = {
    control: (provided, state) => ({
        ...provided,
        minHeight: '38px',
        height: '38px',
        borderRadius: '8px',
        borderColor: state.isFocused ? colors.primary : '#c0dbff',
        boxShadow: state.isFocused ? `0 0 0 1px ${colors.primary}` : 'none',
        fontSize: '0.85rem',
        backgroundColor: '#ffffff',
        '&:hover': {
            borderColor: colors.primary
        }
    }),
    valueContainer: (provided) => ({
        ...provided,
        height: '38px',
        padding: '0 8px'
    }),
    input: (provided) => ({
        ...provided,
        margin: '0px',
        fontSize: '0.85rem'
    }),
    indicatorsContainer: (provided) => ({
        ...provided,
        height: '38px'
    }),
    menu: (provided) => ({
        ...provided,
        zIndex: 9999,
        fontSize: '0.85rem',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    }),
    menuPortal: (provided) => ({
        ...provided,
        zIndex: 9999
    }),
    option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected
            ? colors.primary
            : state.isFocused
            ? '#e6fffa'
            : '#ffffff',
        color: state.isSelected ? '#ffffff' : '#1e293b',
        cursor: 'pointer',
        fontSize: '0.85rem',
        padding: '8px 12px'
    }),
    placeholder: (provided) => ({
        ...provided,
        color: '#94a3b8',
        fontSize: '0.85rem'
    }),
    singleValue: (provided) => ({
        ...provided,
        color: '#1e293b',
        fontSize: '0.85rem'
    })
};

const DEFAULT_SHIPPING_ADDRESS = `M/s. SHANMUGA HOSPITAL LTD,
Reg. Off.: 51/24, SHANMUGA HOSPITAL BUILDING,
SARADHA COLLEGE ROAD, SALEM – 636007.
GSTIN: 33ABDCS8326A1ZP
STATE: TAMILNADU STATE CODE: 33
CONTACT: 63745 99385.`;

const DEFAULT_BILLING_ADDRESS = `SHANMUGA MEDICAL RESEARCH FOUNDATION TRUST
FLAT NO: 2, SARADHA COLLEGE ROAD,
SALEM – 636007.
GSTIN: 33AACTS1080N2ZC`;

const DEFAULT_PAYMENT_TERMS = '50% Advance with PO and remaining 50% will be done after dispatch';
const DEFAULT_TERMS = `1. Goods must be strictly according to specifications.\n2. Damaged goods will be rejected and returned.`;
const sanitizeTerms = (terms) => {
    if (!terms) return '';
    return terms
        .replace(/2\.\s*Invoices must mention this PO number\.?\s*\n?/gi, '')
        .replace(/3\.\s*Damaged goods/gi, '2. Damaged goods')
        .trim();
};


const StoresPurchaseOrderFormat = () => {
    const today = dayjs().format('YYYY-MM-DD');
    const oneMonthAgo = dayjs().subtract(1, 'month').format('YYYY-MM-DD');
    const getBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || '';

    const [poList, setPoList] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [itemsMaster, setItemsMaster] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [fromDate, setFromDate] = useState(oneMonthAgo);
    const [toDate, setToDate] = useState(today);
    const [selectedVendor, setSelectedVendor] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [totalAmount, setTotalAmount] = useState(0);

    // Modal state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingPo, setEditingPo] = useState(null);
    const [previewPo, setPreviewPo] = useState(null);

    // Add Vendor Modal state
    const [showAddVendorModal, setShowAddVendorModal] = useState(false);
    const [savingVendor, setSavingVendor] = useState(false);
    const [newVendorData, setNewVendorData] = useState({
        name: '',
        vendor_type: 'SUPPLIER',
        contact_person: '',
        phone: '',
        email: '',
        gstin: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        pincode: ''
    });

    // Add Item Master Modal state
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [savingItem, setSavingItem] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [groups, setGroups] = useState([]);
    const [categories, setCategories] = useState([]);
    const [itemMastersLoaded, setItemMastersLoaded] = useState(false);
    const [includeSignature, setIncludeSignature] = useState(false);
    const [newItemMasterData, setNewItemMasterData] = useState({
        itemName: '',
        department: '',
        category: '',
        group: '',
        hsn: '',
        stockReorderLevel: '',
        total_quantity: 0,
        approved_quantity: 0
    });

    // New PO Form state
    const [formData, setFormData] = useState({
        vendor_id: '',
        vendor_name: '',
        po_date: today,
        expected_delivery_date: dayjs().add(7, 'day').format('YYYY-MM-DD'),
        quotation_ref_no: '',
        subject: '',
        payment_terms: DEFAULT_PAYMENT_TERMS,
        advance_percent: 0,
        advance_amount: 0,
        advance_mode: 'percent',
        round_type: 'add',
        round_amount: 0,
        shipping_address: DEFAULT_SHIPPING_ADDRESS,
        billing_address: DEFAULT_BILLING_ADDRESS,
        terms_and_conditions: DEFAULT_TERMS,
        items: [],
        remarks: ''
    });

    // Item line item in modal
    const [selectedItem, setSelectedItem] = useState('');
    const [itemQty, setItemQty] = useState(1);
    const [itemRate, setItemRate] = useState(0);
    const [itemGst, setItemGst] = useState(18);
    const [itemDiscount, setItemDiscount] = useState(0);
    const [itemDiscountType, setItemDiscountType] = useState('percent'); // 'percent' | 'amount'

    useEffect(() => {
        fetchVendors();
        fetchItemsMaster();
        fetchPOs();
    }, []);

    const fetchVendors = async () => {
        try {
            const res = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/general-store-vendors/`);
            if (res && res.success) {
                const list = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.data) ? res.data.data : [];
                setVendors(list);
            }
        } catch (err) {
            console.error("Error fetching vendors:", err);
        }
    };

    const fetchItemsMaster = async () => {
        try {
            const res = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/item-master/`);
            if (res && res.success && res.data) {
                setItemsMaster(Array.isArray(res.data) ? res.data : []);
            }
        } catch (err) {
            console.error("Error fetching item master:", err);
        }
    };

    const fetchPOs = async () => {
        try {
            setLoading(true);
            let query = [];
            if (fromDate) query.push(`from_date=${fromDate}`);
            if (toDate) query.push(`to_date=${toDate}`);
            if (selectedVendor) query.push(`vendor_id=${selectedVendor}`);
            if (statusFilter) query.push(`status=${statusFilter}`);
            if (searchTerm) query.push(`search=${encodeURIComponent(searchTerm)}`);

            const queryString = query.length > 0 ? `?${query.join('&')}` : '';
            const res = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/stores-purchase-orders/${queryString}`);
            if (res && res.success && res.data) {
                setPoList(res.data.data || []);
                setTotalAmount(res.data.total_amount || 0);
            } else {
                setPoList([]);
            }
        } catch (err) {
            console.error("Error fetching POs:", err);
            setPoList([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItemLine = () => {
        if (!selectedItem) return;
        const itmObj = itemsMaster.find(i => i.item_id === selectedItem);
        if (!itmObj) return;

        const rate = parseFloat(itemRate) || parseFloat(itmObj.unit_price) || 0;
        const qty = parseFloat(itemQty) || 1;
        const discInput = Math.max(0, parseFloat(itemDiscount) || 0);
        const gst = parseFloat(itemGst) || 0;

        const lineSubtotal = qty * rate;
        const gstVal = (lineSubtotal * gst) / 100;
        const grossTotal = lineSubtotal + gstVal;
        let lineDiscVal = 0;
        let discPct = 0;
        if (itemDiscountType === 'amount') {
            lineDiscVal = Math.min(grossTotal, discInput);
            discPct = grossTotal > 0 ? round((lineDiscVal / grossTotal) * 100) : 0;
        } else {
            discPct = Math.min(100, discInput);
            lineDiscVal = (grossTotal * discPct) / 100;
        }
        const taxableVal = lineSubtotal;
        const lineTotal = Math.max(0, grossTotal - lineDiscVal);

        const newItem = {
            item_id: itmObj.item_id,
            itemName: itmObj.itemName,
            hsn: itmObj.hsn || '',
            quantity: qty,
            rate: rate,
            discount_type: itemDiscountType,
            discount_percent: discPct,
            discount_amount: round(lineDiscVal),
            gst_percent: gst,
            taxable_amount: round(taxableVal),
            tax_amount: round(gstVal),
            total_amount: round(lineTotal)
        };

        const updatedItems = [...formData.items, newItem];
        const autoSubject = updatedItems.map(it => `${it.itemName} (Qty: ${it.quantity})`).join(', ');

        setFormData(prev => ({
            ...prev,
            items: updatedItems,
            subject: prev.subject ? prev.subject : autoSubject
        }));

        setSelectedItem('');
        setItemQty(1);
        setItemRate(0);
        setItemDiscount(0);
    };

    const handleRemoveItemLine = (idx) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== idx)
        }));
    };

    const round = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

    const extractAdvancePercent = (terms) => {
        const text = String(terms || '');
        const m1 = text.match(/(\d+(?:\.\d+)?)\s*%\s*advance/i);
        if (m1) return Math.min(100, Math.max(0, parseFloat(m1[1]) || 0));
        const m2 = text.match(/advance[^0-9%]{0,20}(\d+(?:\.\d+)?)\s*%/i);
        if (m2) return Math.min(100, Math.max(0, parseFloat(m2[1]) || 0));
        return 0;
    };

    const resolveAdvanceDetails = (poObj, netTotal) => {
        const total = parseFloat(netTotal || 0);
        const storedAmt = parseFloat(poObj?.advance_amount || 0);
        const storedPct = parseFloat(poObj?.advance_percent || 0);
        const termPct = extractAdvancePercent(poObj?.payment_terms);
        const mode = poObj?.advance_mode;

        let advPct = storedPct > 0 ? storedPct : termPct;
        let advAmt = 0;

        if (mode === 'amount' && storedAmt > 0) {
            advAmt = Math.min(total > 0 ? total : storedAmt, storedAmt);
            advPct = total > 0 ? round((advAmt / total) * 100) : storedPct;
        } else if (advPct > 0) {
            advAmt = total > 0 ? round((total * advPct) / 100) : storedAmt;
        } else if (storedAmt > 0) {
            advAmt = Math.min(total > 0 ? total : storedAmt, storedAmt);
            advPct = total > 0 ? round((advAmt / total) * 100) : 0;
        }

        const balanceAmt = round(Math.max(0, total - advAmt));
        return { advPct: round(advPct), advAmt: round(advAmt), balanceAmt };
    };

    const handleUpdateItemLine = (idx, field, value) => {
        setFormData(prev => {
            const updated = prev.items.map((it, i) => {
                if (i !== idx) return it;
                const next = { ...it, [field]: value };
                const qty = parseFloat(next.quantity) || 0;
                const rate = parseFloat(next.rate) || 0;
                const gst = parseFloat(next.gst_percent) || 0;
                const lineSubtotal = qty * rate;
                const gstVal = (lineSubtotal * gst) / 100;
                const grossTotal = lineSubtotal + gstVal;

                let discType = next.discount_type || 'percent';
                let discPct = parseFloat(next.discount_percent) || 0;
                let lineDiscVal = parseFloat(next.discount_amount) || 0;

                if (field === 'discount_amount') {
                    discType = 'amount';
                    lineDiscVal = Math.min(grossTotal, Math.max(0, parseFloat(value) || 0));
                    discPct = grossTotal > 0 ? round((lineDiscVal / grossTotal) * 100) : 0;
                } else if (field === 'discount_percent') {
                    discType = 'percent';
                    discPct = Math.min(100, Math.max(0, parseFloat(value) || 0));
                    lineDiscVal = round((grossTotal * discPct) / 100);
                } else if (discType === 'amount') {
                    lineDiscVal = Math.min(grossTotal, Math.max(0, lineDiscVal));
                    discPct = grossTotal > 0 ? round((lineDiscVal / grossTotal) * 100) : 0;
                } else {
                    lineDiscVal = round((grossTotal * discPct) / 100);
                }

                const taxableVal = lineSubtotal;
                const lineTotal = Math.max(0, grossTotal - lineDiscVal);
                return {
                    ...next,
                    discount_type: discType,
                    discount_percent: field === 'discount_percent' ? value : discPct,
                    discount_amount: field === 'discount_amount' ? value : round(lineDiscVal),
                    taxable_amount: round(taxableVal),
                    tax_amount: round(gstVal),
                    total_amount: round(lineTotal)
                };
            });
            return { ...prev, items: updated };
        });
    };

    const calcTotals = () => {
        let subtotal = 0;
        let tax = 0;
        let disc = 0;
        let total = 0;

        formData.items.forEach(it => {
            const qty = parseFloat(it.quantity) || 0;
            const rate = parseFloat(it.rate) || 0;
            const gst = parseFloat(it.gst_percent) || 0;
            const lineSubtotal = qty * rate;
            const lineTax = it.tax_amount !== undefined ? (parseFloat(it.tax_amount) || 0) : (lineSubtotal * gst) / 100;
            const grossTotal = lineSubtotal + lineTax;
            const discPct = parseFloat(it.discount_percent) || 0;
            const dVal = it.discount_amount !== undefined && it.discount_amount !== ''
                ? Math.min(grossTotal, Math.max(0, parseFloat(it.discount_amount) || 0))
                : (grossTotal * discPct) / 100;
            subtotal += lineSubtotal;
            disc += dVal;
            tax += lineTax;
            total += parseFloat(it.total_amount) || Math.max(0, grossTotal - dVal);
        });

        const rawRoundAmount = Math.abs(parseFloat(formData.round_amount) || 0);
        const signedRoundAmount = formData.round_type === 'subtract' ? -rawRoundAmount : rawRoundAmount;
        const grandTotal = round(Math.max(0, total + signedRoundAmount));

        return {
            subtotal: round(subtotal),
            discount_amount: round(disc),
            tax_amount: round(tax),
            round_amount: round(signedRoundAmount),
            total_amount: grandTotal
        };
    };

    const resetPoForm = () => {
        setEditingPo(null);
        setFormData({
            vendor_id: '',
            vendor_name: '',
            po_date: today,
            expected_delivery_date: dayjs().add(7, 'day').format('YYYY-MM-DD'),
            quotation_ref_no: '',
            subject: '',
            payment_terms: DEFAULT_PAYMENT_TERMS,
            advance_percent: 0,
            advance_amount: 0,
            advance_mode: 'percent',
            round_type: 'add',
            round_amount: 0,
            shipping_address: DEFAULT_SHIPPING_ADDRESS,
            billing_address: DEFAULT_BILLING_ADDRESS,
            terms_and_conditions: DEFAULT_TERMS,
            items: [],
            remarks: ''
        });
    };

    const handleOpenEditPo = (po) => {
        if (!po) return;
        const parsedItems = parsePoItems(po.items).map(it => {
            const qty = parseFloat(it.quantity || 0);
            const rate = parseFloat(it.rate || it.unit_price || 0);
            const lineSubtotal = qty * rate;
            const gst = parseFloat(it.gst_percent || 0);
            const tax = it.tax_amount !== undefined ? parseFloat(it.tax_amount) : round((lineSubtotal * gst) / 100);
            const grossTotal = lineSubtotal + tax;
            const disc = parseFloat(it.discount_percent || 0);
            const discAmt = it.discount_amount !== undefined ? parseFloat(it.discount_amount) : round((grossTotal * disc) / 100);
            const taxable = it.taxable_amount !== undefined ? parseFloat(it.taxable_amount) : round(lineSubtotal);
            const total = it.total_amount !== undefined ? parseFloat(it.total_amount) : round(Math.max(0, grossTotal - discAmt));
            return {
                ...it,
                quantity: qty,
                rate: rate,
                discount_type: it.discount_type || 'percent',
                discount_percent: disc,
                discount_amount: discAmt,
                gst_percent: gst,
                taxable_amount: taxable,
                tax_amount: tax,
                total_amount: total
            };
        });
        const rawRoundAmount = po.round_amount?.$numberDecimal || po.round_amount || 0;
        const parsedRoundAmount = parseFloat(rawRoundAmount) || 0;
        const poTotal = parseFloat(po.total_amount || 0) || parsedItems.reduce((s, it) => s + (parseFloat(it.total_amount) || 0), 0);
        const advInfo = resolveAdvanceDetails(po, poTotal);
        setEditingPo(po);
        setFormData({
            vendor_id: po.vendor_id || '',
            vendor_name: po.vendor_name || '',
            po_date: po.po_date || today,
            expected_delivery_date: po.expected_delivery_date || '',
            quotation_ref_no: po.quotation_ref_no || '',
            subject: po.subject || '',
            payment_terms: po.payment_terms || DEFAULT_PAYMENT_TERMS,
            advance_percent: advInfo.advPct,
            advance_amount: advInfo.advAmt,
            advance_mode: parseFloat(po.advance_amount || 0) > 0 && !(parseFloat(po.advance_percent || 0) > 0) ? 'amount' : 'percent',
            round_type: parsedRoundAmount < 0 ? 'subtract' : 'add',
            round_amount: Math.abs(parsedRoundAmount),
            shipping_address: po.shipping_address || DEFAULT_SHIPPING_ADDRESS,
            billing_address: po.billing_address || DEFAULT_BILLING_ADDRESS,
            terms_and_conditions: po.terms_and_conditions || DEFAULT_TERMS,
            items: parsedItems,
            remarks: po.remarks || ''
        });
        setShowCreateModal(true);
    };

    const handleSavePo = async (e, approveAfterSave = false) => {
        if (e && e.preventDefault) e.preventDefault();
        if (formData.items.length === 0) {
            alert("Please add at least one item to the Purchase Order.");
            return;
        }

        const totals = calcTotals();
        const advInfo = resolveAdvanceDetails(formData, totals.total_amount);
        const isEdit = Boolean(editingPo);
        const payload = {
            ...formData,
            ...totals,
            advance_percent: advInfo.advPct,
            advance_amount: advInfo.advAmt,
            status: approveAfterSave ? 'APPROVED' : (isEdit ? (editingPo.status || 'DRAFT') : 'DRAFT')
        };

        try {
            setLoading(true);
            const baseUrl = getBaseUrl.replace(/\/$/, '');
            const url = isEdit
                ? `${baseUrl}/stores-purchase-orders/${encodeURIComponent(editingPo.po_number)}/`
                : `${baseUrl}/stores-purchase-orders/`;
            const method = isEdit ? 'PATCH' : 'POST';

            const res = await apiRequest(url, method, payload);
            if (res && res.success) {
                alert(
                    approveAfterSave
                        ? "Purchase Order updated and approved successfully!"
                        : isEdit
                        ? "Purchase Order updated successfully!"
                        : "Purchase Order created successfully! You can edit or approve it from the list."
                );
                setShowCreateModal(false);
                resetPoForm();
                fetchPOs();
            } else {
                alert(res.error || `Failed to ${isEdit ? 'update' : 'create'} Purchase Order.`);
            }
        } catch (err) {
            console.error("Error saving PO:", err);
            alert(`Error ${isEdit ? 'updating' : 'creating'} Purchase Order.`);
        } finally {
            setLoading(false);
        }
    };

    const handleApprovePo = async (po) => {
        if (!po || !po.po_number) return;
        if (!window.confirm(`Approve Purchase Order ${po.po_number}? Once approved, it cannot be edited.`)) return;

        try {
            setLoading(true);
            const res = await apiRequest(
                `${getBaseUrl.replace(/\/$/, '')}/stores-purchase-orders/${encodeURIComponent(po.po_number)}/`,
                'PATCH',
                { status: 'APPROVED' }
            );
            if (res && res.success) {
                alert(`Purchase Order ${po.po_number} approved successfully!`);
                if (previewPo && previewPo.po_number === po.po_number) {
                    setPreviewPo({ ...previewPo, status: 'APPROVED' });
                }
                fetchPOs();
            } else {
                alert(res?.error || "Failed to approve Purchase Order.");
            }
        } catch (err) {
            console.error("Error approving PO:", err);
            alert("Error approving Purchase Order.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeletePo = async (po) => {
        if (!po || !po.po_number) return;
        const st = String(po.status || '').toUpperCase();
        if (['APPROVED', 'RECEIVED', 'SENT', 'CANCELLED'].includes(st)) {
            alert('Cannot delete an approved or closed Purchase Order.');
            return;
        }
        if (!window.confirm(`Delete Purchase Order ${po.po_number}? This action can only be performed on unapproved POs.`)) return;

        try {
            setLoading(true);
            const res = await apiRequest(
                `${getBaseUrl.replace(/\/$/, '')}/stores-purchase-orders/${encodeURIComponent(po.po_number)}/`,
                'DELETE'
            );
            if (res && res.success) {
                alert(`Purchase Order ${po.po_number} deleted successfully!`);
                if (previewPo && previewPo.po_number === po.po_number) {
                    setPreviewPo(null);
                }
                fetchPOs();
            } else {
                alert(res?.error || 'Failed to delete Purchase Order.');
            }
        } catch (err) {
            console.error('Error deleting PO:', err);
            alert('Error deleting Purchase Order.');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveNewVendor = async () => {
        if (!newVendorData.name.trim()) {
            alert('Please enter Vendor Name');
            return;
        }
        try {
            setSavingVendor(true);
            const res = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/general-store-vendors/`, 'POST', newVendorData);
            if (res?.success && res.data) {
                const created = res.data;
                setVendors(prev => [created, ...prev]);
                setFormData(prev => ({
                    ...prev,
                    vendor_id: created.vendor_id,
                    vendor_name: created.name || '',
                    payment_terms: created.payment_terms || prev.payment_terms
                }));
                setShowAddVendorModal(false);
                setNewVendorData({
                    name: '',
                    vendor_type: 'SUPPLIER',
                    contact_person: '',
                    phone: '',
                    email: '',
                    gstin: '',
                    address_line1: '',
                    address_line2: '',
                    city: '',
                    state: '',
                    pincode: ''
                });
                alert("New Vendor added successfully!");
            } else {
                alert(res?.error || "Failed to add Vendor.");
            }
        } catch (err) {
            console.error("Error adding vendor:", err);
            alert("Error adding Vendor.");
        } finally {
            setSavingVendor(false);
        }
    };

    const openAddItemMasterModal = async () => {
        setShowAddItemModal(true);
        if (!itemMastersLoaded) {
            try {
                const baseUrl = getBaseUrl.replace(/\/$/, '');
                const [deptsRes, groupsRes, catsRes] = await Promise.all([
                    apiRequest(`${baseUrl}/department-master/`),
                    apiRequest(`${baseUrl}/group-master/`),
                    apiRequest(`${baseUrl}/category-master/`)
                ]);
                if (deptsRes?.success && Array.isArray(deptsRes.data)) setDepartments(deptsRes.data);
                if (groupsRes?.success && Array.isArray(groupsRes.data)) setGroups(groupsRes.data);
                if (catsRes?.success && Array.isArray(catsRes.data)) setCategories(catsRes.data);
                setItemMastersLoaded(true);
            } catch (err) {
                console.error("Error loading item master metadata:", err);
            }
        }
    };

    const handleSaveNewItemMaster = async () => {
        if (!newItemMasterData.itemName || !newItemMasterData.department || !newItemMasterData.category || !newItemMasterData.group || !newItemMasterData.stockReorderLevel) {
            alert("Please fill all required fields marked with *");
            return;
        }
        try {
            setSavingItem(true);
            const payload = {
                ...newItemMasterData,
                unit_price: 0,
                stockReorderLevel: String(newItemMasterData.stockReorderLevel || 0),
                total_quantity: Number(newItemMasterData.total_quantity) || 0,
                approved_quantity: Number(newItemMasterData.approved_quantity) || 0,
                group: newItemMasterData.group,
                group_code: newItemMasterData.group,
                category: newItemMasterData.category,
                category_code: newItemMasterData.category
            };
            const response = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/item-master/`, 'POST', payload);
            if (response && response.success) {
                alert("New Item Master added successfully!");
                setShowAddItemModal(false);
                await fetchItemsMaster();
                if (response.data) {
                    setSelectedItem(response.data.item_id || '');
                    setItemRate(response.data.unit_price || 0);
                }
                setNewItemMasterData({
                    itemName: '',
                    department: '',
                    category: '',
                    group: '',
                    hsn: '',
                    stockReorderLevel: '',
                    total_quantity: 0,
                    approved_quantity: 0
                });
            } else {
                const errDetail = response?.error || (response?.data && typeof response.data === 'object'
                    ? Object.entries(response.data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
                    : 'Bad Request');
                alert("Failed to add Item Master: " + errDetail);
            }
        } catch (err) {
            console.error("Error adding item master:", err);
            alert("Error saving Item Master.");
        } finally {
            setSavingItem(false);
        }
    };

    const exportToExcel = () => {
        if (!poList || poList.length === 0) return;
        const excelData = poList.map(po => ({
            'PO Number': po.po_number,
            'PO Date': po.po_date,
            'Vendor ID': po.vendor_id,
            'Vendor Name': po.vendor_name,
            'Quotation Ref': po.quotation_ref_no || '',
            'Payment Terms': po.payment_terms,
            'Delivery Date': po.expected_delivery_date,
            'Items Count': (po.items || []).length,
            'Subtotal (₹)': po.subtotal,
            'Tax (₹)': po.tax_amount,
            'Total Amount (₹)': po.total_amount,
            'Status': po.status
        }));

        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "PurchaseOrders");
        XLSX.writeFile(wb, `Stores_Purchase_Orders_${today}.xlsx`);
    };

    const parsePoItems = (items) => {
        if (!items) return [];
        if (Array.isArray(items)) return items;
        if (typeof items === 'string') {
            try {
                return JSON.parse(items);
            } catch (e) {
                try {
                    const cleaned = items.replace(/OrderedDict\(/g, '').replace(/\)/g, '').replace(/'/g, '"');
                    return JSON.parse(cleaned);
                } catch (e2) {
                    return [];
                }
            }
        }
        return [];
    };

    const numberToWords = (num) => {
        if (num === null || num === undefined || isNaN(num)) return 'Zero Only';
        num = Math.round(Number(num));
        if (num === 0) return 'Rupees Zero Only';

        const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
        const double = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        const formatTenth = (n) => {
            if (n < 10) return single[n];
            if (n >= 10 && n < 20) return double[n - 10];
            return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + single[n % 10] : '');
        };

        const formatHundred = (n) => {
            if (n > 99) {
                const h = single[Math.floor(n / 100)] + ' Hundred';
                const rem = n % 100;
                return rem !== 0 ? h + ' and ' + formatTenth(rem) : h;
            }
            return formatTenth(n);
        };

        let words = '';
        if (num >= 10000000) { words += formatHundred(Math.floor(num / 10000000)) + ' Crore '; num %= 10000000; }
        if (num >= 100000) { words += formatHundred(Math.floor(num / 100000)) + ' Lakh '; num %= 100000; }
        if (num >= 1000) { words += formatHundred(Math.floor(num / 1000)) + ' Thousand '; num %= 1000; }
        if (num > 0) words += formatHundred(num);
        return 'Rupees ' + words.trim() + ' Only';
    };

    const formatVendorAddress = (vendorObj) => {
        if (!vendorObj) return ['Registered Supplier Address'];
        const lines = [];
        if (vendorObj.address_line1) lines.push(vendorObj.address_line1);
        if (vendorObj.address_line2) lines.push(vendorObj.address_line2);
        if (vendorObj.address && !vendorObj.address_line1) lines.push(vendorObj.address);
        
        const cityStatePin = [
            vendorObj.city,
            vendorObj.state ? `${vendorObj.state}${vendorObj.pincode ? ` - ${vendorObj.pincode}` : ''}` : vendorObj.pincode
        ].filter(Boolean).join(', ');
        
        if (cityStatePin) lines.push(cityStatePin);
        if (lines.length === 0) lines.push('Registered Supplier Address');
        return lines;
    };

    const handlePrintPo = (po) => {
        if (!po) return;
        const items = parsePoItems(po.items);
        const subtotal = parseFloat(po.subtotal || 0);
        const discount = parseFloat(po.discount_amount || 0);
        const taxAmount = parseFloat(po.tax_amount || 0);
        const roundOff = parseFloat(po.round_amount?.$numberDecimal || po.round_amount || 0);
        const cgst = taxAmount / 2;
        const sgst = taxAmount / 2;
        const totalAmount = parseFloat(po.total_amount || (subtotal + taxAmount - discount + roundOff));
        const words = numberToWords(totalAmount);

        const vendorObj = vendors.find(v => v.vendor_id === po.vendor_id) || {};
        const vendorAddressLines = formatVendorAddress(vendorObj);
        const vendorGst = vendorObj.gstin || vendorObj.gst_number || po.vendor_gstin || '';
        const vendorPhone = vendorObj.phone || vendorObj.mobile || vendorObj.contact_no || '';

        const autoSubject = items.map(it => `${it.itemName || it.item_id}${it.quantity ? ' Qty : ' + it.quantity : ''}`).join(' & ');
        const displaySubject = po.subject || autoSubject || 'Hospital Consumables / Store Supplies';

        const itemsRowsHtml = items.map((it, idx) => {
            const qty = parseFloat(it.quantity || 0);
            const rate = parseFloat(it.rate || it.unit_price || 0);
            const lineSubtotal = qty * rate;
            const gstPct = parseFloat(it.gst_percent || 0);
            const lineTaxable = it.taxable_amount !== undefined ? parseFloat(it.taxable_amount) : lineSubtotal;
            const lineTax = it.tax_amount !== undefined ? parseFloat(it.tax_amount) : (lineTaxable * gstPct / 100);
            const grossTotal = lineTaxable + lineTax;
            const discPct = parseFloat(it.discount_percent || 0);
            const discAmt = it.discount_amount !== undefined ? parseFloat(it.discount_amount) : round((grossTotal * discPct) / 100);
            const lineTotal = it.total_amount !== undefined ? parseFloat(it.total_amount) : Math.max(0, grossTotal - discAmt);
            const discDisplay = discAmt > 0
                ? (discPct > 0 ? `${discPct}% <span style="font-size: 9px; color: #64748b;">(₹${discAmt.toFixed(2)})</span>` : `₹${discAmt.toFixed(2)}`)
                : (discPct > 0 ? `${discPct}%` : '-');

            return `
                <tr>
                    <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                    <td>
                        <div style="font-weight: 700; color: #0f172a; font-size: 11.5px;">${it.itemName || it.item_id}</div>
                        <div style="font-size: 9.5px; color: #64748b;">Code: ${it.item_id || '-'}</div>
                    </td>
                    <td style="text-align: center; font-family: monospace; font-size: 10.5px;">${it.hsn || '-'}</td>
                    <td style="text-align: right; font-weight: 700;">${qty}</td>
                    <td style="text-align: right;">₹${rate.toFixed(2)}</td>
                    <td style="text-align: right;">${discDisplay}</td>
                    <td style="text-align: right; font-weight: 600;">₹${lineTaxable.toFixed(2)}</td>
                    <td style="text-align: right;">${gstPct}% <span style="font-size: 9.5px; color: #64748b;">(₹${lineTax.toFixed(2)})</span></td>
                    <td style="text-align: right; font-weight: 800; color: #0f172a;">₹${lineTotal.toFixed(2)}</td>
                </tr>
            `;
        }).join('');

        const printAdv = resolveAdvanceDetails(po, totalAmount);

        const printWindow = window.open('', '_blank', 'width=950,height=850');
        if (!printWindow) {
            alert("Please allow popups to print the Purchase Order.");
            return;
        }

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Purchase_Order_${po.po_number || 'Official'}</title>
                <style>
                    @page {
                        size: A4 portrait;
                        margin: 10mm 12mm 12mm 12mm;
                    }
                    * {
                        box-sizing: border-box;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    body {
                        font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
                        margin: 0;
                        padding: 0;
                        color: #0f172a;
                        background: #fff;
                        font-size: 11.5px;
                        line-height: 1.4;
                    }
                    .po-container {
                        width: 100%;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 12px 16px;
                    }
                    .header-table {
                        width: 100%;
                        border-collapse: collapse;
                        border-bottom: 2px solid #0f766e;
                        padding-bottom: 8px;
                        margin-bottom: 12px;
                    }
                    .header-logo-cell {
                        text-align: left;
                        vertical-align: middle;
                        width: 50%;
                    }
                    .header-logo-cell img {
                        height: 58px;
                        max-width: 250px;
                        object-fit: contain;
                    }
                    .header-title-cell {
                        text-align: right;
                        vertical-align: middle;
                        width: 50%;
                    }
                    .dept-title {
                        font-size: 15px;
                        font-weight: 800;
                        color: #1e3a8a;
                        letter-spacing: 0.8px;
                        text-transform: uppercase;
                        margin-bottom: 2px;
                    }
                    .po-title {
                        font-size: 14px;
                        font-weight: 800;
                        color: #0f766e;
                        letter-spacing: 0.8px;
                        text-transform: uppercase;
                    }
                    .metadata-strip {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-size: 12px;
                        font-weight: 700;
                        color: #0f172a;
                        margin: 10px 0 14px 0;
                    }
                    .vendor-block {
                        margin-bottom: 12px;
                        font-size: 11.5px;
                        line-height: 1.5;
                    }
                    .vendor-to {
                        font-weight: 800;
                        color: #0f172a;
                        margin-bottom: 2px;
                    }
                    .vendor-details {
                        padding-left: 28px;
                    }
                    .vendor-name {
                        font-weight: 800;
                        color: #0f172a;
                        font-size: 12px;
                        text-transform: uppercase;
                    }
                    .subject-strip {
                        margin: 14px 0 10px 0;
                        font-size: 12px;
                        line-height: 1.5;
                    }
                    .subject-label {
                        font-weight: 800;
                        color: #0f172a;
                        text-decoration: underline;
                    }
                    .subject-text {
                        font-weight: 700;
                        color: #1e293b;
                        margin-left: 4px;
                    }
                    .ref-paragraph {
                        margin: 10px 0 14px 0;
                        font-size: 11.5px;
                        line-height: 1.6;
                        color: #1e293b;
                        text-align: justify;
                    }
                    .items-table {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 10px 0;
                    }
                    .items-table th {
                        background: #f1f5f9;
                        color: #0f172a;
                        padding: 7px 8px;
                        font-size: 10px;
                        font-weight: 800;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        border: 1px solid #cbd5e1;
                    }
                    .items-table td {
                        padding: 6px 8px;
                        font-size: 10.5px;
                        border: 1px solid #cbd5e1;
                        vertical-align: middle;
                    }
                    .items-table tr:nth-child(even) {
                        background: #fafafa;
                    }
                    .summary-grid {
                        display: grid;
                        grid-template-columns: 1.4fr 1fr;
                        border: 1px solid #cbd5e1;
                        border-top: none;
                        background: #ffffff;
                    }
                    .words-box {
                        padding: 10px 14px;
                        border-right: 1px solid #cbd5e1;
                        font-size: 10.5px;
                        background: #fafafa;
                    }
                    .totals-box {
                        padding: 10px 14px;
                        background: #ffffff;
                        font-size: 11px;
                    }
                    .calc-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 3px;
                    }
                    .calc-row.grand-total {
                        border-top: 1.5px solid #0f766e;
                        margin-top: 5px;
                        padding-top: 5px;
                        font-size: 12.5px;
                        font-weight: 900;
                        color: #0f766e;
                    }
                    .payment-terms-box {
                        margin: 12px 0 10px 0;
                        padding: 8px 12px;
                        border: 1px solid #cbd5e1;
                        border-radius: 4px;
                        background: #f8fafc;
                        font-size: 11px;
                        line-height: 1.5;
                        color: #0f172a;
                        white-space: pre-line;
                    }
                    .signatory-section {
                        display: flex;
                        justify-content: flex-end;
                        margin: 16px 0 18px 0;
                        padding-right: 15px;
                    }
                    .signatory-box {
                        text-align: center;
                        min-width: 190px;
                    }
                    .signatory-box img {
                        max-height: 55px;
                        max-width: 150px;
                        object-fit: contain;
                        display: block;
                        margin: 0 auto 3px auto;
                    }
                    .signatory-label {
                        font-weight: 800;
                        font-size: 11.5px;
                        color: #0f172a;
                        border-top: 1px solid #334155;
                        padding-top: 4px;
                    }
                    .address-table {
                        width: 100%;
                        border: 1.5px solid #0f172a;
                        border-collapse: collapse;
                        margin-top: 14px;
                        font-size: 10px;
                        line-height: 1.45;
                    }
                    .address-table td {
                        padding: 8px 12px;
                        vertical-align: top;
                    }
                    .address-col-left {
                        width: 50%;
                        border-right: 1.5px solid #0f172a;
                    }
                    .address-header {
                        font-weight: 800;
                        text-decoration: underline;
                        margin-bottom: 4px;
                        color: #0f172a;
                        font-size: 10.5px;
                    }
                    .footer-section {
                        margin-top: 18px;
                        padding-top: 8px;
                        border-top: 1.5px solid #0f766e;
                        font-size: 9.5px;
                        color: #334155;
                        line-height: 1.35;
                    }
                    .footer-top-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-weight: 800;
                        color: #0f766e;
                        font-size: 10px;
                    }
                </style>
            </head>
            <body>
                <div class="po-container">
                    <!-- Top Letterhead Header -->
                    <table class="header-table">
                        <tr>
                            <td class="header-logo-cell">
                                <img src="${PO_LOGO_BASE64}" alt="Shanmuga Hospital Logo" />
                            </td>
                            <td class="header-title-cell">
                                <div class="dept-title">PURCHASE DEPARTMENT</div>
                                <div class="po-title">PURCHASE ORDER</div>
                            </td>
                        </tr>
                    </table>

                    <!-- PO NO & DATE Strip -->
                    <div class="metadata-strip">
                        <div>PO NO: <strong>${po.po_number || 'PENDING'}</strong></div>
                        <div>DATE: <strong>${po.po_date || today}</strong></div>
                    </div>

                    <!-- Vendor Details -->
                    <div class="vendor-block">
                        <div class="vendor-to">TO,</div>
                        <div class="vendor-details">
                            <div class="vendor-name">${po.vendor_name || po.vendor_id || 'SUPPLIER'}</div>
                            ${vendorAddressLines.map(line => `<div>${line}</div>`).join('')}
                            ${vendorGst ? `<div><strong>GSTIN:</strong> ${vendorGst}</div>` : ''}
                            ${vendorPhone ? `<div><strong>Phone:</strong> ${vendorPhone}</div>` : ''}
                        </div>
                    </div>

                    <!-- Subject Line -->
                    <div class="subject-strip">
                        <span class="subject-label">SUB: PURCHASE  ORDER  FOR;</span>
                        <div class="subject-text" style="padding-left: 28px; margin-top: 2px;">
                            ${displaySubject}
                        </div>
                    </div>

                    <!-- Quotation Reference Paragraph -->
                    <div class="ref-paragraph">
                        With reference to your revised Proforma Invoice no <strong>${po.quotation_ref_no || po.po_number || 'N/A'}</strong>, after discussion and acceptance of the quote rate as <strong>Rs.${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/- (Including tax)</strong>, we are raising purchase order for with the mentioned specifications which you have mentioned in quotation.
                    </div>

                    <!-- Items Table -->
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th style="width: 30px; text-align: center;">#</th>
                                <th style="text-align: left;">Item Description & Specifications</th>
                                <th style="width: 75px; text-align: center;">HSN</th>
                                <th style="width: 45px; text-align: right;">Qty</th>
                                <th style="width: 75px; text-align: right;">Rate (₹)</th>
                                <th style="width: 45px; text-align: right;">Disc %</th>
                                <th style="width: 80px; text-align: right;">Taxable (₹)</th>
                                <th style="width: 85px; text-align: right;">GST Rate</th>
                                <th style="width: 90px; text-align: right;">Total (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRowsHtml || '<tr><td colspan="9" style="text-align:center; padding:12px;">No item rows</td></tr>'}
                        </tbody>
                    </table>

                    <!-- Totals & Words -->
                    <div class="summary-grid">
                        <div class="words-box">
                            <div style="font-weight: 700; color: #0f766e; text-transform: uppercase; margin-bottom: 2px; font-size: 9.5px;">Amount in Words:</div>
                            <div style="font-weight: 800; color: #0f172a; font-style: italic;">${words}</div>
                            ${po.terms_and_conditions ? `
                                <div style="margin-top: 8px; font-size: 9.5px; color: #475569;">
                                    <strong>Terms & Conditions:</strong>
                                    <div style="white-space: pre-line; line-height: 1.35;">${sanitizeTerms(po.terms_and_conditions)}</div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="totals-box">
                            <div class="calc-row">
                                <span style="color: #64748b;">Subtotal:</span>
                                <span style="font-weight: 600;">₹${subtotal.toFixed(2)}</span>
                            </div>
                            <div class="calc-row">
                                <span style="color: #64748b;">Taxable Value:</span>
                                <span style="font-weight: 600;">₹${subtotal.toFixed(2)}</span>
                            </div>
                            <div class="calc-row" style="color: #475569;">
                                <span>CGST:</span>
                                <span>₹${cgst.toFixed(2)}</span>
                            </div>
                            <div class="calc-row" style="color: #475569;">
                                <span>SGST:</span>
                                <span>₹${sgst.toFixed(2)}</span>
                            </div>
                            ${discount > 0 ? `
                                <div class="calc-row" style="color: #dc2626;">
                                    <span>Discount (on MRP):</span>
                                    <span>- ₹${discount.toFixed(2)}</span>
                                </div>
                            ` : ''}
                            ${roundOff !== 0 ? `
                                <div class="calc-row" style="color: #475569;">
                                    <span>Round Off:</span>
                                    <span>${roundOff > 0 ? '+' : '-'} ₹${Math.abs(roundOff).toFixed(2)}</span>
                                </div>
                            ` : ''}
                            <div class="calc-row grand-total">
                                <span>NET TOTAL:</span>
                                <span>₹${totalAmount.toFixed(2)}</span>
                            </div>
                            ${printAdv.advAmt > 0 ? `
                                <div class="calc-row" style="color: #b45309; font-weight: 700; margin-top: 4px;">
                                    <span>Advance (${printAdv.advPct > 0 ? `${printAdv.advPct}%` : 'Rs.'}):</span>
                                    <span>₹${printAdv.advAmt.toFixed(2)}</span>
                                </div>
                                <div class="calc-row" style="color: #0f172a; font-weight: 700;">
                                    <span>Balance Payable:</span>
                                    <span>₹${printAdv.balanceAmt.toFixed(2)}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Payment Terms -->
                    <div class="payment-terms-box">
                        <strong>Payment terms:</strong> ${po.payment_terms || DEFAULT_PAYMENT_TERMS}
                    </div>

                    <!-- Authorized Signatory -->
                    <div class="signatory-section">
                        <div class="signatory-box">
                            ${includeSignature ? `<img src="${PO_SIGN_BASE64}" alt="Authorized Signatory" />` : `<div style="height: 45px;"></div>`}
                            <div class="signatory-label">Authorized Signatory</div>
                        </div>
                    </div>

                    <!-- Two-column Box for Shipping & Billing Address -->
                    <table class="address-table">
                        <tr>
                            <td class="address-col-left">
                                <div class="address-header">SHIPPING ADDRESS:</div>
                                <div style="white-space: pre-line;">${po.shipping_address || DEFAULT_SHIPPING_ADDRESS}</div>
                            </td>
                            <td>
                                <div class="address-header">BILLING ADDRESS:</div>
                                <div style="white-space: pre-line;">${po.billing_address || DEFAULT_BILLING_ADDRESS}</div>
                            </td>
                        </tr>
                    </table>

                    <!-- Official Footer -->
                    <div class="footer-section">
                        <div class="footer-top-row">
                            <span>SHANMUGA HOSPITAL LTD</span>
                            <span>https://shanmugahospital.com/</span>
                        </div>
                        <div>51/24, Saradha College Road, Salem – 636007.</div>
                        <div>PH: 0427-2706630 / 8248456660 &nbsp;|&nbsp; Email: purchase@smrft.org</div>
                    </div>
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `;

        printWindow.document.open();
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    return (
        <PageWrapper style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <Container>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ margin: 0, color: colors.primary, fontSize: '1.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <ShoppingBag size={28} color={colors.primary} /> Stores Purchase Order (PO) Format
                        </h1>
                        <p style={{ margin: '4px 0 0 0', color: colors.textMuted, fontSize: '0.9rem' }}>
                            Create, manage, and print official Stores Purchase Orders standardized with hospital letterhead.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <Button 
                            onClick={exportToExcel}
                            style={{ background: '#10b981', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' }}
                        >
                            <Download size={16} /> Export Excel
                        </Button>
                        <Button 
                            onClick={() => { resetPoForm(); setShowCreateModal(true); }}
                            style={{ background: colors.primary, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer' }}
                        >
                            <Plus size={18} /> New Purchase Order
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <ControlsContainer style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ flex: '1 1 180px', minWidth: '150px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: colors.textMuted, display: 'block', marginBottom: '4px' }}>From Date</label>
                        <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} style={{ width: '100%' }} />
                    </div>
                    <div style={{ flex: '1 1 180px', minWidth: '150px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: colors.textMuted, display: 'block', marginBottom: '4px' }}>To Date</label>
                        <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} style={{ width: '100%' }} />
                    </div>
                    <div style={{ flex: '1 1 220px', minWidth: '190px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: colors.textMuted, display: 'block', marginBottom: '4px' }}>Supplier / Vendor</label>
                        <ReactSelect
                            options={[
                                { value: '', label: 'All Suppliers' },
                                ...vendors.map(v => ({ value: v.vendor_id, label: `${v.name} (${v.vendor_id})` }))
                            ]}
                            value={[
                                { value: '', label: 'All Suppliers' },
                                ...vendors.map(v => ({ value: v.vendor_id, label: `${v.name} (${v.vendor_id})` }))
                            ].find(opt => opt.value === selectedVendor) || { value: '', label: 'All Suppliers' }}
                            onChange={opt => setSelectedVendor(opt ? opt.value : '')}
                            styles={customSelectStyles}
                            menuPortalTarget={document.body}
                            isSearchable
                            placeholder="Search Supplier..."
                        />
                    </div>
                    <div style={{ flex: '1 1 160px', minWidth: '140px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: colors.textMuted, display: 'block', marginBottom: '4px' }}>Status</label>
                        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: '100%' }}>
                            <option value="">All Statuses</option>
                            <option value="DRAFT">DRAFT</option>
                            <option value="APPROVED">APPROVED</option>
                            <option value="SENT">SENT</option>
                            <option value="RECEIVED">RECEIVED</option>
                            <option value="CANCELLED">CANCELLED</option>
                        </Select>
                    </div>
                    <div style={{ flex: '1 1 200px', minWidth: '180px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: colors.textMuted, display: 'block', marginBottom: '4px' }}>Search PO / Vendor</label>
                        <Input 
                            type="text" 
                            placeholder="PO No, Vendor Name..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-end' }}>
                        <Button onClick={fetchPOs} style={{ background: colors.primary, color: '#fff', padding: '9px 16px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' }}>
                            <Search size={16} /> Filter
                        </Button>
                        <Button onClick={() => { setFromDate(oneMonthAgo); setToDate(today); setSelectedVendor(''); setStatusFilter(''); setSearchTerm(''); setTimeout(fetchPOs, 50); }} style={{ background: '#e2e8f0', color: colors.textMain, padding: '9px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </Button>
                    </div>
                </ControlsContainer>

                {/* Summary Card */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                    <div style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: `1px solid ${colors.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ color: colors.textMuted, fontSize: '0.85rem', fontWeight: '600' }}>TOTAL PURCHASE ORDERS</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: colors.primary, marginTop: '4px' }}>{poList.length}</div>
                        </div>
                        <FileText size={32} color={colors.primary} opacity={0.3} />
                    </div>
                    <div style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: `1px solid ${colors.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ color: colors.textMuted, fontSize: '0.85rem', fontWeight: '600' }}>TOTAL PO VALUE</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#059669', marginTop: '4px' }}>₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                        </div>
                        <CheckCircle size={32} color="#059669" opacity={0.3} />
                    </div>
                </div>

                {/* PO Table */}
                <TableWrapper style={{ background: '#ffffff', borderRadius: '12px', border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
                    <Table>
                        <thead>
                            <Tr>
                                <Th>PO Number</Th>
                                <Th>PO Date</Th>
                                <Th>Vendor / Supplier</Th>
                                <Th>Quotation Ref</Th>
                                <Th>Delivery Date</Th>
                                <Th>Items</Th>
                                <Th style={{ textAlign: 'right' }}>Total Amount</Th>
                                <Th>Status</Th>
                                <Th style={{ textAlign: 'center' }}>Actions</Th>
                            </Tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <Tr>
                                    <Td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>
                                        <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: colors.primary }} />
                                        <p style={{ marginTop: '8px', color: colors.textMuted }}>Loading Purchase Orders...</p>
                                    </Td>
                                </Tr>
                            ) : poList.length === 0 ? (
                                <Tr>
                                    <Td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: colors.textMuted }}>
                                        No purchase orders found matching the filter criteria.
                                    </Td>
                                </Tr>
                            ) : (
                                poList.map(po => (
                                    <Tr key={po.po_number}>
                                        <Td style={{ fontWeight: '700', color: colors.primary }}>{po.po_number}</Td>
                                        <Td>{po.po_date}</Td>
                                        <Td>
                                            <div style={{ fontWeight: '600' }}>{po.vendor_name || po.vendor_id}</div>
                                            <div style={{ fontSize: '0.75rem', color: colors.textMuted }}>ID: {po.vendor_id}</div>
                                        </Td>
                                        <Td>
                                            <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: '500' }}>
                                                {po.quotation_ref_no || '-'}
                                            </span>
                                        </Td>
                                        <Td>{po.expected_delivery_date || 'N/A'}</Td>
                                        <Td>{(po.items || []).length} items</Td>
                                        <Td style={{ textAlign: 'right', fontWeight: '700', color: '#059669' }}>
                                            ₹{parseFloat(po.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </Td>
                                        <Td>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: '700',
                                                background: po.status === 'RECEIVED' || po.status === 'APPROVED' ? '#ecfdf5' : (po.status === 'CANCELLED' ? '#fef2f2' : '#fef3c7'),
                                                color: po.status === 'RECEIVED' || po.status === 'APPROVED' ? '#059669' : (po.status === 'CANCELLED' ? '#dc2626' : '#d97706')
                                            }}>
                                                {po.status || 'DRAFT'}
                                            </span>
                                        </Td>
                                        <Td style={{ textAlign: 'center' }}>
                                            {(() => {
                                                const isApproved = po.status === 'APPROVED' || po.status === 'RECEIVED' || po.status === 'SENT';
                                                const isLocked = isApproved || po.status === 'CANCELLED';
                                                return (
                                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                                        <Button 
                                                            onClick={() => setPreviewPo(po)}
                                                            style={{ padding: '6px 10px', background: '#e0f2fe', color: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                                                            title="Preview Hospital Format PO"
                                                        >
                                                            <Eye size={14} /> View
                                                        </Button>
                                                        <Button 
                                                            onClick={() => handleOpenEditPo(po)}
                                                            disabled={isLocked}
                                                            style={{ padding: '6px 10px', background: isLocked ? '#f1f5f9' : '#fef3c7', color: isLocked ? '#94a3b8' : '#b45309', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: isLocked ? 'not-allowed' : 'pointer' }}
                                                            title={isLocked ? "Cannot edit approved/closed PO" : "Edit Purchase Order"}
                                                        >
                                                            <Pencil size={14} /> Edit
                                                        </Button>
                                                        <Button 
                                                            onClick={() => handleApprovePo(po)}
                                                            disabled={isLocked}
                                                            style={{ padding: '6px 10px', background: isApproved ? '#ecfdf5' : '#ffedd5', color: isApproved ? '#059669' : '#ea580c', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: isLocked ? 'not-allowed' : 'pointer' }}
                                                            title={isApproved ? "Already Approved" : "Approve Purchase Order"}
                                                        >
                                                            <CheckCheck size={14} /> {isApproved ? 'Approved' : 'Approve'}
                                                        </Button>
                                                        <Button 
                                                            onClick={() => handlePrintPo(po)}
                                                            style={{ padding: '6px 10px', background: colors.primary, color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                                                            title="Print Official Template"
                                                        >
                                                            <Printer size={14} /> Print
                                                        </Button>
                                                        {!isLocked && (
                                                            <Button
                                                                onClick={() => handleDeletePo(po)}
                                                                style={{ padding: '6px 10px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                                                                title="Soft Delete Purchase Order"
                                                            >
                                                                <Trash2 size={14} /> Delete
                                                            </Button>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </Td>
                                    </Tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </TableWrapper>

                {/* Create / Edit PO Modal */}
                {showCreateModal && (
                    <ModalOverlay style={{ zIndex: 1050 }}>
                        <ModalContainer style={{ maxWidth: '1050px', width: '95vw', maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}>
                            <ModalHeader style={{ padding: '16px 24px', borderBottom: `1px solid ${colors.border}` }}>
                                <ModalTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ShoppingBag size={20} color={colors.primary} /> {editingPo ? `Edit Purchase Order — ${editingPo.po_number}` : 'Create Purchase Order (Official Hospital Format)'}
                                </ModalTitle>
                                <CloseButton onClick={() => { setShowCreateModal(false); resetPoForm(); }}><X size={20} /></CloseButton>
                            </ModalHeader>

                            <ModalBody style={{ padding: '24px', overflowY: 'auto' }}>
                                <form onSubmit={(e) => handleSavePo(e, false)}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain }}>Select Supplier / Vendor *</label>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAddVendorModal(true)}
                                                    style={{
                                                        background: '#ecfdf5',
                                                        color: '#059669',
                                                        border: '1px solid #a7f3d0',
                                                        borderRadius: '6px',
                                                        padding: '2px 8px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '700',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '3px'
                                                    }}
                                                >
                                                    <Plus size={12} /> Add Vendor
                                                </button>
                                            </div>
                                            <ReactSelect 
                                                options={vendors.map(v => ({ value: v.vendor_id, label: `${v.name} (${v.vendor_id})` }))}
                                                value={vendors.map(v => ({ value: v.vendor_id, label: `${v.name} (${v.vendor_id})` })).find(opt => opt.value === formData.vendor_id) || null}
                                                onChange={opt => {
                                                    const vId = opt ? opt.value : '';
                                                    const v = vendors.find(vend => vend.vendor_id === vId);
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        vendor_id: vId,
                                                        vendor_name: v ? v.name : '',
                                                        payment_terms: (v && v.payment_terms) ? v.payment_terms : prev.payment_terms
                                                    }));
                                                }}
                                                styles={customSelectStyles}
                                                menuPortalTarget={document.body}
                                                isSearchable
                                                isClearable
                                                placeholder="-- Choose Vendor --"
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>PO Date *</label>
                                            <Input type="date" required value={formData.po_date} onChange={e => setFormData(prev => ({ ...prev, po_date: e.target.value }))} style={{ width: '100%' }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Expected Delivery Date</label>
                                            <Input type="date" value={formData.expected_delivery_date} onChange={e => setFormData(prev => ({ ...prev, expected_delivery_date: e.target.value }))} style={{ width: '100%' }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Proforma Invoice / Quotation Ref No</label>
                                            <Input 
                                                type="text" 
                                                placeholder="e.g. RES/26-27/01 or Quote #"
                                                value={formData.quotation_ref_no} 
                                                onChange={e => setFormData(prev => ({ ...prev, quotation_ref_no: e.target.value }))} 
                                                style={{ width: '100%' }} 
                                            />
                                        </div>
                                    </div>

                                    {/* 1. Subject Line in a single big line */}
                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>
                                            Subject Line (SUB: PURCHASE ORDER FOR;)
                                        </label>
                                        <Input 
                                            type="text" 
                                            placeholder="Auto-generated or custom subject line (e.g. SUB: PURCHASE ORDER FOR MEDICINES / SURGICALS)..."
                                            value={formData.subject} 
                                            onChange={e => setFormData(prev => ({ ...prev, subject: e.target.value }))} 
                                            style={{ width: '100%', height: '40px', fontSize: '0.9rem', padding: '0 12px' }} 
                                        />
                                    </div>

                                    {/* 2. Payment Terms field + Advance % / Rs */}
                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>
                                            Payment Terms
                                        </label>
                                        <textarea 
                                            rows="3"
                                            placeholder="Enter payment terms (e.g. 50% Advance with PO and remaining 50% will be done after dispatch)..."
                                            value={formData.payment_terms} 
                                            onChange={e => {
                                                const val = e.target.value;
                                                const parsedPct = extractAdvancePercent(val);
                                                const curTotal = calcTotals().total_amount;
                                                setFormData(prev => ({
                                                    ...prev,
                                                    payment_terms: val,
                                                    ...(parsedPct > 0 ? {
                                                        advance_mode: 'percent',
                                                        advance_percent: parsedPct,
                                                        advance_amount: round((curTotal * parsedPct) / 100)
                                                    } : {})
                                                }));
                                            }} 
                                            style={{ 
                                                width: '100%', 
                                                minHeight: '85px', 
                                                padding: '10px 14px', 
                                                borderRadius: '8px', 
                                                border: `1px solid ${colors.border}`, 
                                                fontFamily: 'inherit', 
                                                fontSize: '0.88rem', 
                                                resize: 'vertical',
                                                boxSizing: 'border-box' 
                                            }} 
                                        />
                                        {(() => {
                                            const curTotal = calcTotals().total_amount;
                                            const advInfo = resolveAdvanceDetails(formData, curTotal);
                                            return (
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '10px', background: '#fffbeb', padding: '10px 14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                                                    <div>
                                                        <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#92400e', display: 'block', marginBottom: '4px' }}>Advance (%)</label>
                                                        <Input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            step="any"
                                                            value={formData.advance_mode === 'percent' ? formData.advance_percent : advInfo.advPct}
                                                            onChange={e => {
                                                                const pct = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    advance_mode: 'percent',
                                                                    advance_percent: e.target.value,
                                                                    advance_amount: round((curTotal * pct) / 100)
                                                                }));
                                                            }}
                                                            style={{ width: '100%', height: '34px' }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#92400e', display: 'block', marginBottom: '4px' }}>Advance Amount (₹)</label>
                                                        <Input
                                                            type="number"
                                                            min="0"
                                                            step="any"
                                                            value={formData.advance_mode === 'amount' ? formData.advance_amount : advInfo.advAmt}
                                                            onChange={e => {
                                                                const amt = Math.max(0, parseFloat(e.target.value) || 0);
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    advance_mode: 'amount',
                                                                    advance_amount: e.target.value,
                                                                    advance_percent: curTotal > 0 ? round((amt / curTotal) * 100) : 0
                                                                }));
                                                            }}
                                                            style={{ width: '100%', height: '34px' }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#92400e', display: 'block', marginBottom: '4px' }}>Balance Payable (₹)</label>
                                                        <div style={{ height: '34px', display: 'flex', alignItems: 'center', fontWeight: '800', color: '#0f172a', fontSize: '0.95rem' }}>
                                                            ₹{advInfo.balanceAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    {/* Item Addition Section */}
                                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: `1px solid ${colors.border}`, marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: colors.primary }}>Add Line Items to PO</h4>
                                            <button
                                                type="button"
                                                onClick={openAddItemMasterModal}
                                                style={{
                                                    background: '#eff6ff',
                                                    color: '#2563eb',
                                                    border: '1px solid #bfdbfe',
                                                    borderRadius: '6px',
                                                    padding: '4px 10px',
                                                    fontSize: '0.78rem',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}
                                            >
                                                <Plus size={13} /> Add Item
                                            </button>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'flex-end' }}>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: '600', color: colors.textMuted }}>Item</label>
                                                <ReactSelect 
                                                    options={itemsMaster.map(it => ({ value: it.item_id, label: `${it.itemName} (${it.item_id})` }))}
                                                    value={itemsMaster.map(it => ({ value: it.item_id, label: `${it.itemName} (${it.item_id})` })).find(opt => opt.value === selectedItem) || null}
                                                    onChange={opt => {
                                                        const itmId = opt ? opt.value : '';
                                                        setSelectedItem(itmId);
                                                        const it = itemsMaster.find(i => i.item_id === itmId);
                                                        if (it) setItemRate(it.unit_price || 0);
                                                    }}
                                                    styles={customSelectStyles}
                                                    menuPortalTarget={document.body}
                                                    isSearchable
                                                    isClearable
                                                    placeholder="-- Choose Item --"
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: '600', color: colors.textMuted }}>Qty</label>
                                                <Input value={itemQty} onChange={e => setItemQty(e.target.value)} style={{ width: '100%' }} />
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: '600', color: colors.textMuted }}>Unit Rate (₹)</label>
                                                <Input value={itemRate} onChange={e => setItemRate(e.target.value)} style={{ width: '100%' }} />
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                                    <label style={{ fontSize: '0.75rem', fontWeight: '600', color: colors.textMuted }}>
                                                        Disc ({itemDiscountType === 'amount' ? '₹' : '%'})
                                                    </label>
                                                    <select
                                                        value={itemDiscountType}
                                                        onChange={e => setItemDiscountType(e.target.value)}
                                                        style={{ fontSize: '0.72rem', fontWeight: '700', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '1px 4px', background: '#fff', cursor: 'pointer' }}
                                                    >
                                                        <option value="percent">%</option>
                                                        <option value="amount">₹</option>
                                                    </select>
                                                </div>
                                                <Input type="number" min="0" step="any" value={itemDiscount} onChange={e => setItemDiscount(e.target.value)} style={{ width: '100%' }} />
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: '600', color: colors.textMuted }}>GST %</label>
                                                <Select value={itemGst} onChange={e => setItemGst(e.target.value)} style={{ width: '100%' }}>
                                                    <option value="0">0%</option>
                                                    <option value="5">5%</option>
                                                    <option value="12">12%</option>
                                                    <option value="18">18%</option>
                                                    <option value="28">28%</option>
                                                </Select>
                                            </div>
                                            <div>
                                                <Button type="button" onClick={handleAddItemLine} style={{ background: '#059669', color: '#fff', padding: '8px 14px', borderRadius: '6px', border: 'none', fontWeight: '600', height: '38px', cursor: 'pointer' }}>
                                                    + Add
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Added Items Table */}
                                    {formData.items.length > 0 && (
                                        <div style={{ marginBottom: '20px', border: `1px solid ${colors.border}`, borderRadius: '8px', overflowX: 'auto' }}>
                                            <Table style={{ fontSize: '0.85rem' }}>
                                                <thead>
                                                    <Tr style={{ background: '#f1f5f9' }}>
                                                        <Th style={{ width: '40px' }}>#</Th>
                                                        <Th>Item</Th>
                                                        <Th>HSN</Th>
                                                        <Th style={{ textAlign: 'right' }}>Qty</Th>
                                                        <Th style={{ textAlign: 'right' }}>Rate</Th>
                                                        <Th style={{ textAlign: 'right' }}>Disc%</Th>
                                                        <Th style={{ textAlign: 'right' }}>Disc (₹)</Th>
                                                        <Th style={{ textAlign: 'right' }}>Taxable</Th>
                                                        <Th style={{ textAlign: 'right' }}>GST</Th>
                                                        <Th style={{ textAlign: 'right' }}>Total</Th>
                                                        <Th style={{ width: '50px' }}></Th>
                                                    </Tr>
                                                </thead>
                                                <tbody>
                                                    {formData.items.map((it, idx) => (
                                                        <Tr key={idx}>
                                                            <Td>{idx + 1}</Td>
                                                            <Td style={{ fontWeight: '600', minWidth: '200px' }}>
                                                                <Input
                                                                    type="text"
                                                                    value={it.itemName || ''}
                                                                    onChange={e => handleUpdateItemLine(idx, 'itemName', e.target.value)}
                                                                    style={{ width: '100%', padding: '4px 8px', height: '30px', fontWeight: '600' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ minWidth: '85px' }}>
                                                                <Input
                                                                    type="text"
                                                                    value={it.hsn || ''}
                                                                    onChange={e => handleUpdateItemLine(idx, 'hsn', e.target.value)}
                                                                    placeholder="-"
                                                                    style={{ width: '80px', padding: '4px 6px', height: '30px' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ textAlign: 'right' }}>
                                                                <Input
                                                                    type="number"
                                                                    min="1"
                                                                    step="any"
                                                                    value={it.quantity}
                                                                    onChange={e => handleUpdateItemLine(idx, 'quantity', e.target.value)}
                                                                    style={{ width: '70px', textAlign: 'right', padding: '4px 6px', height: '30px' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ textAlign: 'right' }}>
                                                                <Input
                                                                    type="number"
                                                                    min="0"
                                                                    step="any"
                                                                    value={it.rate}
                                                                    onChange={e => handleUpdateItemLine(idx, 'rate', e.target.value)}
                                                                    style={{ width: '85px', textAlign: 'right', padding: '4px 6px', height: '30px' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ textAlign: 'right' }}>
                                                                <Input
                                                                    type="number"
                                                                    min="0"
                                                                    max="100"
                                                                    step="any"
                                                                    value={it.discount_percent}
                                                                    onChange={e => handleUpdateItemLine(idx, 'discount_percent', e.target.value)}
                                                                    style={{ width: '65px', textAlign: 'right', padding: '4px 6px', height: '30px' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ textAlign: 'right' }}>
                                                                <Input
                                                                    type="number"
                                                                    min="0"
                                                                    step="any"
                                                                    value={it.discount_amount !== undefined ? it.discount_amount : round((parseFloat(it.quantity || 0) * parseFloat(it.rate || 0) * (1 + parseFloat(it.gst_percent || 0) / 100) * parseFloat(it.discount_percent || 0)) / 100)}
                                                                    onChange={e => handleUpdateItemLine(idx, 'discount_amount', e.target.value)}
                                                                    style={{ width: '78px', textAlign: 'right', padding: '4px 6px', height: '30px' }}
                                                                />
                                                            </Td>
                                                            <Td style={{ textAlign: 'right' }}>₹{it.taxable_amount}</Td>
                                                            <Td style={{ textAlign: 'right' }}>
                                                                <Select
                                                                    value={it.gst_percent}
                                                                    onChange={e => handleUpdateItemLine(idx, 'gst_percent', e.target.value)}
                                                                    style={{ width: '70px', padding: '4px 6px', height: '30px' }}
                                                                >
                                                                    <option value="0">0%</option>
                                                                    <option value="5">5%</option>
                                                                    <option value="12">12%</option>
                                                                    <option value="18">18%</option>
                                                                    <option value="28">28%</option>
                                                                </Select>
                                                            </Td>
                                                            <Td style={{ textAlign: 'right', fontWeight: '700' }}>₹{it.total_amount}</Td>
                                                            <Td style={{ textAlign: 'center' }}>
                                                                <button type="button" onClick={() => handleRemoveItemLine(idx)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </Td>
                                                        </Tr>
                                                    ))}
                                                </tbody>
                                            </Table>

                                            {/* Totals Preview */}
                                            {(() => {
                                                const curTotals = calcTotals();
                                                const advInfo = resolveAdvanceDetails(formData, curTotals.total_amount);
                                                return (
                                                    <div style={{ padding: '12px 16px', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '20px', flexWrap: 'wrap', fontWeight: '700', fontSize: '0.9rem', borderTop: `1px solid ${colors.border}` }}>
                                                        <div>Subtotal: <span style={{ color: colors.textMain }}>₹{curTotals.subtotal}</span></div>
                                                        <div>Discount: <span style={{ color: '#ef4444' }}>-₹{curTotals.discount_amount}</span></div>
                                                        <div>Tax (GST): <span style={{ color: colors.textMain }}>₹{curTotals.tax_amount}</span></div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                            <span style={{ fontSize: '0.78rem', color: '#475569' }}>ROUND OFF:</span>
                                                            <select
                                                                value={formData.round_type || 'add'}
                                                                onChange={e => setFormData(prev => ({ ...prev, round_type: e.target.value }))}
                                                                style={{ padding: '3px 6px', fontSize: '0.8rem', borderRadius: '4px', border: `1px solid ${colors.border}`, background: '#fff', color: '#0f172a', cursor: 'pointer' }}
                                                            >
                                                                <option value="add">(+) Add</option>
                                                                <option value="subtract">(-) Subtract</option>
                                                            </select>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={formData.round_amount}
                                                                onChange={e => setFormData(prev => ({ ...prev, round_amount: e.target.value }))}
                                                                style={{ width: '70px', padding: '3px 6px', fontSize: '0.82rem', borderRadius: '4px', border: `1px solid ${colors.border}`, textAlign: 'right' }}
                                                            />
                                                        </div>
                                                        <div style={{ color: colors.primary, fontSize: '1rem' }}>Net Total: ₹{curTotals.total_amount}</div>
                                                        {advInfo.advAmt > 0 && (
                                                            <>
                                                                <div style={{ color: '#b45309' }}>Advance ({advInfo.advPct}%): ₹{advInfo.advAmt}</div>
                                                                <div style={{ color: '#0f172a' }}>Balance: ₹{advInfo.balanceAmt}</div>
                                                            </>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    )}

                                    {/* Addresses & Additional Information */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Shipping Address (Shanmuga Hospital Ltd)</label>
                                            <textarea
                                                rows="4"
                                                value={formData.shipping_address}
                                                onChange={e => setFormData(prev => ({ ...prev, shipping_address: e.target.value }))}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${colors.border}`, fontFamily: 'inherit', fontSize: '0.82rem' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Billing Address (SMRFT)</label>
                                            <textarea
                                                rows="4"
                                                value={formData.billing_address}
                                                onChange={e => setFormData(prev => ({ ...prev, billing_address: e.target.value }))}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${colors.border}`, fontFamily: 'inherit', fontSize: '0.82rem' }}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Terms & Conditions</label>
                                            <textarea
                                                rows="3"
                                                value={formData.terms_and_conditions}
                                                onChange={e => setFormData(prev => ({ ...prev, terms_and_conditions: e.target.value }))}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${colors.border}`, fontFamily: 'inherit', fontSize: '0.82rem' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '6px' }}>Remarks / Special Instructions</label>
                                            <textarea
                                                rows="3"
                                                placeholder="Optional notes..."
                                                value={formData.remarks}
                                                onChange={e => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${colors.border}`, fontFamily: 'inherit', fontSize: '0.82rem' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Form Actions */}
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                                        <Button type="button" onClick={() => { setShowCreateModal(false); resetPoForm(); }} style={{ background: '#e2e8f0', color: colors.textMain, padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={loading} style={{ background: colors.primary, color: '#fff', padding: '10px 24px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                            {loading ? (editingPo ? 'Updating...' : 'Creating...') : (editingPo ? 'Update Purchase Order' : 'Generate Purchase Order')}
                                        </Button>
                                        {editingPo && editingPo.status !== 'APPROVED' && (
                                            <Button
                                                type="button"
                                                disabled={loading}
                                                onClick={(e) => handleSavePo(e, true)}
                                                style={{ background: '#059669', color: '#fff', padding: '10px 24px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                            >
                                                <CheckCheck size={16} /> Save & Approve
                                            </Button>
                                        )}
                                    </div>
                                </form>
                            </ModalBody>
                        </ModalContainer>
                    </ModalOverlay>
                )}

                {/* Printable PO Preview Modal (Matches Word Doc Layout) */}
                {previewPo && (() => {
                    const items = parsePoItems(previewPo.items);
                    const subtotal = parseFloat(previewPo.subtotal || 0);
                    const discount = parseFloat(previewPo.discount_amount || 0);
                    const taxAmount = parseFloat(previewPo.tax_amount || 0);
                    const roundOff = parseFloat(previewPo.round_amount?.$numberDecimal || previewPo.round_amount || 0);
                    const cgst = taxAmount / 2;
                    const sgst = taxAmount / 2;
                    const totalAmount = parseFloat(previewPo.total_amount || (subtotal + taxAmount - discount + roundOff));
                    const words = numberToWords(totalAmount);

                    const vendorObj = vendors.find(v => v.vendor_id === previewPo.vendor_id) || {};
                    const vendorAddressLines = formatVendorAddress(vendorObj);
                    const vendorGst = vendorObj.gstin || vendorObj.gst_number || previewPo.vendor_gstin || '';
                    const vendorPhone = vendorObj.phone || vendorObj.mobile || vendorObj.contact_no || '';

                    const autoSubject = items.map(it => `${it.itemName || it.item_id}${it.quantity ? ' Qty : ' + it.quantity : ''}`).join(' & ');
                    const displaySubject = previewPo.subject || autoSubject || 'Hospital Consumables / Store Supplies';
                    const isPreviewApproved = previewPo.status === 'APPROVED' || previewPo.status === 'RECEIVED' || previewPo.status === 'SENT';
                    const isPreviewLocked = isPreviewApproved || previewPo.status === 'CANCELLED';

                    return (
                        <ModalOverlay style={{ zIndex: 1100 }}>
                            <ModalContainer style={{ maxWidth: '920px', width: '95vw', maxHeight: '96vh', display: 'flex', flexDirection: 'column' }}>
                                <ModalHeader style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}` }}>
                                    <ModalTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FileText size={20} color={colors.primary} /> Purchase Order Format — {previewPo.po_number}
                                    </ModalTitle>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: '600', color: '#334155', cursor: 'pointer', padding: '5px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#f8fafc', userSelect: 'none' }}>
                                            <input
                                                type="checkbox"
                                                checked={includeSignature}
                                                onChange={(e) => setIncludeSignature(e.target.checked)}
                                            />
                                            Include E-Signature
                                        </label>
                                        <Button
                                            disabled={isPreviewLocked}
                                            onClick={() => {
                                                const target = previewPo;
                                                setPreviewPo(null);
                                                handleOpenEditPo(target);
                                            }}
                                            style={{
                                                padding: '6px 12px',
                                                fontSize: '0.82rem',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                background: isPreviewLocked ? '#f1f5f9' : '#0d9488',
                                                color: isPreviewLocked ? '#94a3b8' : '#ffffff',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: isPreviewLocked ? 'not-allowed' : 'pointer',
                                                fontWeight: '600'
                                            }}
                                            title={isPreviewLocked ? 'Cannot edit approved/closed PO' : 'Edit Purchase Order'}
                                        >
                                            <Pencil size={14} /> Edit
                                        </Button>
                                        <Button
                                            disabled={isPreviewLocked}
                                            onClick={() => handleApprovePo(previewPo)}
                                            style={{
                                                padding: '6px 12px',
                                                fontSize: '0.82rem',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                background: isPreviewApproved ? '#ecfdf5' : (previewPo.status === 'CANCELLED' ? '#f1f5f9' : '#ea580c'),
                                                color: isPreviewApproved ? '#059669' : (previewPo.status === 'CANCELLED' ? '#94a3b8' : '#ffffff'),
                                                border: isPreviewApproved ? '1px solid #a7f3d0' : 'none',
                                                borderRadius: '6px',
                                                cursor: isPreviewLocked ? 'not-allowed' : 'pointer',
                                                fontWeight: '600'
                                            }}
                                            title={isPreviewApproved ? 'Already Approved' : (previewPo.status === 'CANCELLED' ? 'Cancelled PO' : 'Approve Purchase Order')}
                                        >
                                            <CheckCheck size={14} /> {isPreviewApproved ? 'Approved' : 'Approve'}
                                        </Button>
                                        <Button onClick={() => handlePrintPo(previewPo)} style={{ background: colors.primary, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 16px', borderRadius: '6px', border: 'none', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}>
                                            <Printer size={16} /> Print Official PO
                                        </Button>
                                        <CloseButton onClick={() => setPreviewPo(null)}><X size={20} /></CloseButton>
                                    </div>
                                </ModalHeader>

                                <ModalBody style={{ padding: '24px', overflowY: 'auto', background: '#f8fafc' }}>
                                    <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', boxShadow: '0 4px 14px rgba(0,0,0,0.06)', padding: '24px 30px', maxWidth: '820px', margin: '0 auto' }}>
                                        
                                        {/* Top Letterhead Header */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f766e', paddingBottom: '10px', marginBottom: '14px' }}>
                                            <div>
                                                <img src={PO_LOGO_BASE64} alt="Shanmuga Hospital Logo" style={{ height: '56px', maxWidth: '250px', objectFit: 'contain' }} />
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '15px', fontWeight: '800', color: '#1e3a8a', letterSpacing: '0.8px', textTransform: 'uppercase' }}>PURCHASE DEPARTMENT</div>
                                                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f766e', letterSpacing: '0.8px', textTransform: 'uppercase', marginTop: '2px' }}>PURCHASE ORDER</div>
                                            </div>
                                        </div>

                                        {/* PO NO & DATE */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>
                                            <div>PO NO: <strong>{previewPo.po_number}</strong></div>
                                            <div>DATE: <strong>{previewPo.po_date || today}</strong></div>
                                        </div>

                                        {/* Vendor Details */}
                                        <div style={{ marginBottom: '14px', fontSize: '11.5px', lineHeight: '1.5' }}>
                                            <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '2px' }}>TO,</div>
                                            <div style={{ paddingLeft: '28px' }}>
                                                <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '12px', textTransform: 'uppercase' }}>
                                                    {previewPo.vendor_name || previewPo.vendor_id || 'SUPPLIER'}
                                                </div>
                                                {vendorAddressLines.map((line, i) => (
                                                    <div key={i} style={{ color: '#334155' }}>{line}</div>
                                                ))}
                                                {vendorGst && <div style={{ color: '#334155' }}><strong>GSTIN:</strong> {vendorGst}</div>}
                                                {vendorPhone && <div style={{ color: '#334155' }}><strong>Phone:</strong> {vendorPhone}</div>}
                                            </div>
                                        </div>

                                        {/* Subject Line */}
                                        <div style={{ margin: '14px 0 10px 0', fontSize: '12px', lineHeight: '1.5' }}>
                                            <span style={{ fontWeight: '800', color: '#0f172a', textDecoration: 'underline' }}>SUB: PURCHASE  ORDER  FOR;</span>
                                            <div style={{ paddingLeft: '28px', marginTop: '2px', fontWeight: '700', color: '#1e293b' }}>
                                                {displaySubject}
                                            </div>
                                        </div>

                                        {/* Quotation Reference Paragraph */}
                                        <div style={{ margin: '12px 0 14px 0', fontSize: '11.5px', lineHeight: '1.6', color: '#1e293b', textAlign: 'justify' }}>
                                            With reference to your revised Proforma Invoice no <strong>{previewPo.quotation_ref_no || previewPo.po_number || 'N/A'}</strong>, after discussion and acceptance of the quote rate as <strong>Rs.{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/- (Including tax)</strong>, we are raising purchase order for with the mentioned specifications which you have mentioned in quotation.
                                        </div>

                                        {/* Items Table */}
                                        <table style={{ width: '100%', borderCollapse: 'collapse', margin: '12px 0', fontSize: '11px' }}>
                                            <thead>
                                                <tr style={{ background: '#f1f5f9', color: '#0f172a' }}>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'center', width: '30px' }}>#</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'left' }}>Item Description & Specifications</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'center', width: '75px' }}>HSN</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '45px' }}>Qty</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '75px' }}>Rate (₹)</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '45px' }}>Disc %</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '80px' }}>Taxable (₹)</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '85px' }}>GST Rate</th>
                                                    <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'right', width: '90px' }}>Total (₹)</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {items.length === 0 ? (
                                                    <tr><td colSpan="9" style={{ textAlign: 'center', padding: '12px', border: '1px solid #cbd5e1' }}>No item rows</td></tr>
                                                ) : (
                                                    items.map((it, idx) => {
                                                        const qty = parseFloat(it.quantity || 0);
                                                        const rate = parseFloat(it.rate || it.unit_price || 0);
                                                        const lineSubtotal = qty * rate;
                                                        const gstPct = parseFloat(it.gst_percent || 0);
                                                        const lineTaxable = it.taxable_amount !== undefined ? parseFloat(it.taxable_amount) : lineSubtotal;
                                                        const lineTax = it.tax_amount !== undefined ? parseFloat(it.tax_amount) : (lineTaxable * gstPct / 100);
                                                        const grossTotal = lineTaxable + lineTax;
                                                        const discPct = parseFloat(it.discount_percent || 0);
                                                        const discAmt = it.discount_amount !== undefined ? parseFloat(it.discount_amount) : round((grossTotal * discPct) / 100);
                                                        const lineTotal = it.total_amount !== undefined ? parseFloat(it.total_amount) : Math.max(0, grossTotal - discAmt);

                                                        return (
                                                            <tr key={idx} style={{ background: idx % 2 === 1 ? '#fafafa' : '#ffffff' }}>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'center', padding: '6px 8px', fontWeight: '600' }}>{idx + 1}</td>
                                                                <td style={{ border: '1px solid #cbd5e1', padding: '6px 8px' }}>
                                                                    <div style={{ fontWeight: '700', color: '#0f172a' }}>{it.itemName || it.item_id}</div>
                                                                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>Code: {it.item_id || '-'}</div>
                                                                </td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'center', padding: '6px 8px', fontFamily: 'monospace' }}>{it.hsn || '-'}</td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px', fontWeight: '700' }}>{qty}</td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px' }}>₹{rate.toFixed(2)}</td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px' }}>
                                                                    {discAmt > 0 ? (discPct > 0 ? `${discPct}% (₹${discAmt.toFixed(2)})` : `₹${discAmt.toFixed(2)}`) : (discPct > 0 ? `${discPct}%` : '-')}
                                                                </td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px', fontWeight: '600' }}>₹{lineTaxable.toFixed(2)}</td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px' }}>{gstPct}% <span style={{ fontSize: '9.5px', color: '#64748b' }}>(₹{lineTax.toFixed(2)})</span></td>
                                                                <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px 8px', fontWeight: '800', color: '#0f172a' }}>₹{lineTotal.toFixed(2)}</td>
                                                            </tr>
                                                        );
                                                    })
                                                )}
                                            </tbody>
                                        </table>

                                        {/* Totals & Words Box */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', border: '1px solid #cbd5e1', borderTop: 'none', background: '#ffffff', marginBottom: '12px' }}>
                                            <div style={{ padding: '10px 14px', borderRight: '1px solid #cbd5e1', fontSize: '10.5px', background: '#fafafa' }}>
                                                <div style={{ fontWeight: '700', color: '#0f766e', textTransform: 'uppercase', marginBottom: '2px', fontSize: '9.5px' }}>Amount in Words:</div>
                                                <div style={{ fontWeight: '800', color: '#0f172a', fontStyle: 'italic' }}>{words}</div>
                                                {previewPo.terms_and_conditions && (
                                                    <div style={{ marginTop: '8px', fontSize: '9.5px', color: '#475569' }}>
                                                        <strong>Terms & Conditions:</strong>
                                                        <div style={{ whiteSpace: 'pre-line', lineHeight: '1.35' }}>{sanitizeTerms(previewPo.terms_and_conditions)}</div>
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ padding: '10px 14px', background: '#ffffff', fontSize: '11px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                                                    <span style={{ color: '#64748b' }}>Subtotal:</span>
                                                    <span style={{ fontWeight: '600' }}>₹{subtotal.toFixed(2)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                                                    <span style={{ color: '#64748b' }}>Taxable Value:</span>
                                                    <span style={{ fontWeight: '600' }}>₹{subtotal.toFixed(2)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#475569' }}>
                                                    <span>CGST:</span>
                                                    <span>₹{cgst.toFixed(2)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#475569' }}>
                                                    <span>SGST:</span>
                                                    <span>₹{sgst.toFixed(2)}</span>
                                                </div>
                                                {discount > 0 && (
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#dc2626' }}>
                                                        <span>Discount (on MRP):</span>
                                                        <span>- ₹{discount.toFixed(2)}</span>
                                                    </div>
                                                )}
                                                {roundOff !== 0 && (
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#475569' }}>
                                                        <span>Round Off:</span>
                                                        <span>{roundOff > 0 ? '+' : '-'} ₹{Math.abs(roundOff).toFixed(2)}</span>
                                                    </div>
                                                )}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px solid #0f766e', marginTop: '5px', paddingTop: '5px', fontSize: '12.5px', fontWeight: '900', color: '#0f766e' }}>
                                                    <span>NET TOTAL:</span>
                                                    <span>₹{totalAmount.toFixed(2)}</span>
                                                </div>
                                                {(() => {
                                                    const previewAdv = resolveAdvanceDetails(previewPo, totalAmount);
                                                    if (previewAdv.advAmt <= 0) return null;
                                                    return (
                                                        <>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '11px', fontWeight: '700', color: '#b45309' }}>
                                                                <span>Advance ({previewAdv.advPct > 0 ? `${previewAdv.advPct}%` : 'Rs.'}):</span>
                                                                <span>₹{previewAdv.advAmt.toFixed(2)}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px', fontSize: '11px', fontWeight: '700', color: '#0f172a' }}>
                                                                <span>Balance Payable:</span>
                                                                <span>₹{previewAdv.balanceAmt.toFixed(2)}</span>
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Payment Terms */}
                                        <div style={{ margin: '12px 0 10px 0', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#f8fafc', fontSize: '11px', lineHeight: '1.5', color: '#0f172a', whiteSpace: 'pre-line' }}>
                                            <strong>Payment terms:</strong> {previewPo.payment_terms || DEFAULT_PAYMENT_TERMS}
                                        </div>

                                        {/* Authorized Signatory */}
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '16px 0 18px 0', paddingRight: '15px' }}>
                                            <div style={{ textAlign: 'center', minWidth: '190px' }}>
                                                {includeSignature ? (
                                                    <img src={PO_SIGN_BASE64} alt="Authorized Signatory" style={{ maxHeight: '55px', maxWidth: '150px', objectFit: 'contain', display: 'block', margin: '0 auto 3px auto' }} />
                                                ) : (
                                                    <div style={{ height: '45px' }} />
                                                )}
                                                <div style={{ fontWeight: '800', fontSize: '11.5px', color: '#0f172a', borderTop: '1px solid #334155', paddingTop: '4px' }}>
                                                    Authorized Signatory
                                                </div>
                                            </div>
                                        </div>

                                        {/* Shipping & Billing Box */}
                                        <table style={{ width: '100%', border: '1.5px solid #0f172a', borderCollapse: 'collapse', marginTop: '14px', fontSize: '10px', lineHeight: '1.45' }}>
                                            <tbody>
                                                <tr>
                                                    <td style={{ width: '50%', borderRight: '1.5px solid #0f172a', padding: '8px 12px', verticalAlign: 'top' }}>
                                                        <div style={{ fontWeight: '800', textDecoration: 'underline', marginBottom: '4px', color: '#0f172a', fontSize: '10.5px' }}>SHIPPING ADDRESS:</div>
                                                        <div style={{ whiteSpace: 'pre-line' }}>{previewPo.shipping_address || DEFAULT_SHIPPING_ADDRESS}</div>
                                                    </td>
                                                    <td style={{ width: '50%', padding: '8px 12px', verticalAlign: 'top' }}>
                                                        <div style={{ fontWeight: '800', textDecoration: 'underline', marginBottom: '4px', color: '#0f172a', fontSize: '10.5px' }}>BILLING ADDRESS:</div>
                                                        <div style={{ whiteSpace: 'pre-line' }}>{previewPo.billing_address || DEFAULT_BILLING_ADDRESS}</div>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>

                                        {/* Official Footer */}
                                        <div style={{ marginTop: '18px', paddingTop: '8px', borderTop: '1.5px solid #0f766e', fontSize: '9.5px', color: '#334155', lineHeight: '1.35' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '800', color: '#0f766e', fontSize: '10px' }}>
                                                <span>SHANMUGA HOSPITAL LTD</span>
                                                <a href="https://shanmugahospital.com/" target="_blank" rel="noreferrer" style={{ color: '#0f766e', textDecoration: 'none' }}>https://shanmugahospital.com/</a>
                                            </div>
                                            <div>51/24, Saradha College Road, Salem – 636007.</div>
                                            <div>PH: 0427-2706630 / 8248456660 &nbsp;|&nbsp; Email: purchase@smrft.org</div>
                                        </div>
                                    </div>
                                </ModalBody>
                            </ModalContainer>
                        </ModalOverlay>
                    );
                })()}
                {/* Add New Vendor Modal */}
                {showAddVendorModal && (
                    <ModalOverlay style={{ zIndex: 1200 }} onClick={() => setShowAddVendorModal(false)}>
                        <ModalContainer onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px', width: '92%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                            <ModalHeader style={{ padding: '16px 24px', borderBottom: `1px solid ${colors.border}` }}>
                                <ModalTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Building2 size={18} color={colors.primary} /> Add New General Store Vendor
                                </ModalTitle>
                                <CloseButton onClick={() => setShowAddVendorModal(false)}><X size={20} /></CloseButton>
                            </ModalHeader>
                            <ModalBody style={{ padding: '24px', overflowY: 'auto' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Vendor / Company Name *</label>
                                        <Input
                                            placeholder="Enter vendor or supplier name"
                                            value={newVendorData.name}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, name: e.target.value })}
                                            style={{ width: '100%' }}
                                            autoFocus
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Vendor Type *</label>
                                        <Select
                                            value={newVendorData.vendor_type}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, vendor_type: e.target.value })}
                                            style={{ width: '100%' }}
                                        >
                                            <option value="SUPPLIER">Supplier</option>
                                            <option value="MANUFACTURER">Manufacturer</option>
                                            <option value="BOTH">Both</option>
                                        </Select>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>GSTIN</label>
                                        <Input
                                            placeholder="GSTIN Number"
                                            value={newVendorData.gstin}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, gstin: e.target.value.toUpperCase() })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Contact Person</label>
                                        <Input
                                            placeholder="Contact person name"
                                            value={newVendorData.contact_person}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, contact_person: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Phone Number</label>
                                        <Input
                                            placeholder="Phone number"
                                            value={newVendorData.phone}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, phone: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Email</label>
                                        <Input
                                            type="email"
                                            placeholder="Email address"
                                            value={newVendorData.email}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, email: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Address Line 1</label>
                                        <Input
                                            placeholder="Building, street, door no."
                                            value={newVendorData.address_line1}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, address_line1: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Address Line 2</label>
                                        <Input
                                            placeholder="Area, landmark"
                                            value={newVendorData.address_line2}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, address_line2: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>City</label>
                                        <Input
                                            placeholder="City"
                                            value={newVendorData.city}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, city: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>State</label>
                                        <Input
                                            placeholder="State"
                                            value={newVendorData.state}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, state: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Pincode</label>
                                        <Input
                                            placeholder="Pincode"
                                            value={newVendorData.pincode}
                                            onChange={(e) => setNewVendorData({ ...newVendorData, pincode: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                    <Button type="button" onClick={() => setShowAddVendorModal(false)} style={{ background: '#e2e8f0', color: colors.textMain, padding: '9px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                                        Cancel
                                    </Button>
                                    <Button type="button" onClick={handleSaveNewVendor} disabled={savingVendor} style={{ background: colors.primary, color: '#fff', padding: '9px 22px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                        {savingVendor ? 'Saving...' : 'Save Vendor'}
                                    </Button>
                                </div>
                            </ModalBody>
                        </ModalContainer>
                    </ModalOverlay>
                )}

                {/* Add New Item Master Modal */}
                {showAddItemModal && (
                    <ModalOverlay style={{ zIndex: 1200 }} onClick={() => setShowAddItemModal(false)}>
                        <ModalContainer onClick={(e) => e.stopPropagation()} style={{ maxWidth: '750px', width: '92%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                            <ModalHeader style={{ padding: '16px 24px', borderBottom: `1px solid ${colors.border}` }}>
                                <ModalTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ShoppingBag size={18} color={colors.primary} /> Add New Item Master
                                </ModalTitle>
                                <CloseButton onClick={() => setShowAddItemModal(false)}><X size={20} /></CloseButton>
                            </ModalHeader>
                            <ModalBody style={{ padding: '24px', overflowY: 'auto' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Item Name *</label>
                                        <Input
                                            placeholder="Item Name"
                                            value={newItemMasterData.itemName}
                                            onChange={(e) => setNewItemMasterData({ ...newItemMasterData, itemName: e.target.value })}
                                            style={{ width: '100%' }}
                                            autoFocus
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Department *</label>
                                        <ReactSelect
                                            options={departments.map(d => ({ value: d.department_id, label: d.department_name }))}
                                            placeholder="Select Department"
                                            value={departments.find(d => d.department_id === newItemMasterData.department) ? { value: newItemMasterData.department, label: departments.find(d => d.department_id === newItemMasterData.department).department_name } : null}
                                            onChange={(opt) => setNewItemMasterData({ ...newItemMasterData, department: opt ? opt.value : '' })}
                                            styles={customSelectStyles}
                                            menuPortalTarget={document.body}
                                            isSearchable
                                            isClearable
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Group *</label>
                                        <ReactSelect
                                            options={groups.map(g => ({ value: g.group_id || g.id, label: g.group_name || g.name }))}
                                            placeholder="Select Group"
                                            value={groups.map(g => ({ value: g.group_id || g.id, label: g.group_name || g.name })).find(g => g.value === newItemMasterData.group) || null}
                                            onChange={(opt) => setNewItemMasterData({ ...newItemMasterData, group: opt ? opt.value : '' })}
                                            styles={customSelectStyles}
                                            menuPortalTarget={document.body}
                                            isSearchable
                                            isClearable
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Category *</label>
                                        <ReactSelect
                                            options={categories.filter(c => !newItemMasterData.group || (c.group || c.group_id) === newItemMasterData.group || !(c.group || c.group_id)).map(c => ({ value: c.category_id || c.id, label: c.category_name || c.name }))}
                                            placeholder="Select Category"
                                            value={categories.map(c => ({ value: c.category_id || c.id, label: c.category_name || c.name })).find(c => c.value === newItemMasterData.category) || null}
                                            onChange={(opt) => setNewItemMasterData({ ...newItemMasterData, category: opt ? opt.value : '' })}
                                            styles={customSelectStyles}
                                            menuPortalTarget={document.body}
                                            isSearchable
                                            isClearable
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>HSN</label>
                                        <Input
                                            placeholder="HSN Code"
                                            value={newItemMasterData.hsn}
                                            onChange={(e) => setNewItemMasterData({ ...newItemMasterData, hsn: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: colors.textMain, display: 'block', marginBottom: '4px' }}>Stock Reorder Level *</label>
                                        <Input
                                            placeholder="Stock Reorder Level"
                                            value={newItemMasterData.stockReorderLevel}
                                            onChange={(e) => setNewItemMasterData({ ...newItemMasterData, stockReorderLevel: e.target.value })}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                    <Button type="button" onClick={() => setShowAddItemModal(false)} style={{ background: '#e2e8f0', color: colors.textMain, padding: '9px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                                        Cancel
                                    </Button>
                                    <Button type="button" onClick={handleSaveNewItemMaster} disabled={savingItem} style={{ background: colors.primary, color: '#fff', padding: '9px 22px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                        {savingItem ? 'Saving...' : 'Save Item'}
                                    </Button>
                                </div>
                            </ModalBody>
                        </ModalContainer>
                    </ModalOverlay>
                )}
            </Container>
        </PageWrapper>
    );
};

export default StoresPurchaseOrderFormat;
