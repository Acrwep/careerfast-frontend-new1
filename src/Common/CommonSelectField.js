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
  prefix,
  className = "premium-input",
  ...rest
}) {
  return (
    <div className="commonselectfield">
      {label && (
        <div style={{ display: "flex", marginBottom: 8 }}>
          <p style={{ color: "black", margin: 0, fontWeight: 600, fontSize: "14px" }}>
            {mandatory && <span style={{ color: "red" }}>*</span>} {label}
          </p>
        </div>
      )}
      <div className="select-input-wrapper" style={{ position: "relative" }}>
        {prefix && (
          <div className="select-prefix-icon" style={{
            position: "absolute",
            left: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            pointerEvents: "none",
            color: "#a0aec0",
            fontSize: "16px"
          }}>
            {prefix}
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
          className={`${className} ${prefix ? "with-prefix" : ""}`}
          onChange={onChange}
          value={value || undefined}
          disabled={disabled}
          filterOption={(input, option) =>
            (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
          }
          options={options.map((item) => ({
            label: item.label || item.name || String(item.value),
            value: item.value ?? item.isoCode ?? item.id ?? item.name,
          }))}
          {...rest}
        />
      </div>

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
