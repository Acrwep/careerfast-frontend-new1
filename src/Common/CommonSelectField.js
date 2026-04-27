'use client';
import React from "react";
import { Select } from "antd";

export default function CommonSelectField({
  label,
  name,
  placeholder,
  mandatory,
  onChange,
  options = [],
  value,
  error,
  errorMessage,
  disabled,
  showSearch,
  optionFilterProp = "children",
  className = "premium-input",
  ...rest
}) {
  return (
    <div className="commonselectfield">
      {label && (
        <div style={{ display: "flex", marginBottom: 8 }}>
          <p style={{ color: "black", margin: 0 }}>
            {mandatory && <span style={{ color: "red" }}>*</span>} {label}
          </p>
        </div>
      )}
      <Select
        styles={{
          popup: {
            root: {
              zIndex: 9999,
            },
          },
        }}
        showSearch={showSearch}
        placeholder={placeholder}
        optionFilterProp={optionFilterProp}
        className={className}
        onChange={onChange}
        value={value}
        disabled={disabled}
        filterOption={(input, option) =>
          option.label.toLowerCase().includes(input.toLowerCase())
        }
        options={options.map((item) => ({
          label: item.label || item.name || String(item.value),
          value: item.value ?? item.isoCode ?? item.id ?? item.name,
        }))}
        {...rest}
      />

      {mandatory === true && (
        <div
          className={
            error ? "show-premium-input-error" : "hide-premium-input-error"
          }
        >
          <p style={{ color: "red", marginTop: 6, fontSize: 13 }}>
            {label + error}
          </p>
        </div>
      )}
    </div>
  );
}
