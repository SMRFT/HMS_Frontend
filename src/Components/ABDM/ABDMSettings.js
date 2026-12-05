import React, { useState } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";

const Container = styled.div`
  padding: 2rem;
  max-width: 880px;
  margin: 24px auto;
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  border: 1px solid #e2e8f0;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  @media (max-width: 768px) {
    padding: 1.25rem;
    margin: 12px;
    border-radius: 14px;
  }
`;

const Title = styled.h2`
  color: #1e293b;
  margin-bottom: 1.5rem;
  font-weight: 700;
  border-bottom: 3px solid #0d9488;
  padding-bottom: 0.5rem;
  display: inline-block;
`;

const FormGroup = styled.div`
  margin-bottom: 1.35rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.45rem;
  color: #475569;
  font-size: 0.88rem;
  font-weight: 600;
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.95rem;
  color: #1e293b;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.85rem;
  margin-top: 1.75rem;
  flex-wrap: wrap;
`;

const ActionButton = styled.button`
  padding: 0.8rem 1.4rem;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  flex: 1;
  min-width: 190px;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(13, 148, 136, 0.28);
  }
  
  &:disabled {
    background: #cbd5e1;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ResponseBox = styled.pre`
  background: #0f172a;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 12px;
  margin-top: 1.75rem;
  overflow-x: auto;
  font-size: 0.86rem;
  white-space: pre-wrap;
  word-wrap: break-word;
`;

const ABDMSettings = () => {
  const [formData, setFormData] = useState({
    clientId: process.env.REACT_APP_ABDM_CLIENT_ID || "",
    clientSecret: "",
    serviceId: process.env.REACT_APP_ABDM_SERVICE_ID || "",
    bridgeUrl: process.env.REACT_APP_ABDM_BRIDGE_URL || ""
  });

  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };


  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const handleAction = async (endpoint, actionName) => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/${endpoint}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("access_token") || "",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(`${actionName} successful!`);
      } else {
        toast.error(`${actionName} failed. Check response.`);
      }

      setResponse({
        status: res.status,
        data: data
      });

    } catch (error) {
      toast.error(`Error connecting to server for ${actionName}`);
      setResponse({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Title>ABDM Bridge Setup</Title>

      <FormGroup>
        <Label>Client ID (Sandbox ID)</Label>
        <Input
          type="text"
          name="clientId"
          value={formData.clientId}
          onChange={handleChange}
          placeholder="e.g. SBXID_123456"
        />
      </FormGroup>

      <FormGroup>
        <Label>Client Secret</Label>
        <Input
          type="password"
          name="clientSecret"
          value={formData.clientSecret}
          onChange={handleChange}
          placeholder="Enter Client Secret"
        />
      </FormGroup>

      <FormGroup>
        <Label>Service ID (HIP/HIU)</Label>
        <Input
          type="text"
          name="serviceId"
          value={formData.serviceId}
          onChange={handleChange}
          placeholder="e.g. MY_HOSPITAL_HIP"
        />
      </FormGroup>

      <FormGroup>
        <Label>Bridge Webhook URL</Label>
        <Input
          type="text"
          name="bridgeUrl"
          value={formData.bridgeUrl}
          onChange={handleChange}
          placeholder="https://your-domain.com/api/webhook"
        />
      </FormGroup>

      <ButtonGroup>
        <ActionButton
          disabled={loading}
          onClick={() => handleAction('update-bridge-url', 'Update Bridge URL')}
        >
          {loading ? "Processing..." : "1. Update Bridge URL"}
        </ActionButton>
        <ActionButton
          disabled={loading}
          onClick={() => handleAction('add-service', 'Add Service')}
        >
          {loading ? "Processing..." : "2. Add/Update Service"}
        </ActionButton>
        <ActionButton
          disabled={loading}
          onClick={() => handleAction('get-services', 'Fetch Services')}
        >
          {loading ? "Processing..." : "3. Fetch Services"}
        </ActionButton>
      </ButtonGroup>

      {response && (
        <ResponseBox>
          {JSON.stringify(response, null, 2)}
        </ResponseBox>
      )}
    </Container>
  );
};

export default ABDMSettings;
