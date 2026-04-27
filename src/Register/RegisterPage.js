'use client';
import React, { useState, useEffect } from "react";
import {
  Tabs,
  Form,
  Button,
  Typography,
  message,
  Col,
  Row,
} from "antd";
import {
  MailOutlined,
  UserOutlined,
  PhoneOutlined,
  HomeOutlined,
  SolutionOutlined,
} from "@ant-design/icons";
import "../css/RegisterPage.css";
import loginImage from "../images/login_image.png";
import { Link as NextLink, useNavigate } from "@/routing-shim";
import {
  nameValidator,
  emailValidator,
  passwordValidator,
  phoneValidation,
  confirmPasswordValidation,
  orgNameValidation,
  orgTypeValidation,
  officialEmailValidator,
} from "../Common/Validation";
import { getImageUrl } from "../utils/getImageUrl";
import CommonInputField from "../Common/CommonInputField";
import CommonPasswordField from "../Common/CommonPasswordField";
import { getOrganizationType, register } from "../ApiService/action";
import CommonSelectField from "../Common/CommonSelectField";


const { Title, Text } = Typography;

const RegisterPage = () => {
  const [form] = Form.useForm();
  const [fname, setFname] = useState("");
  const [fnameError, setFnameError] = useState("");
  const [lname, setLname] = useState("");
  const [lnameError, setLnameError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [officialEmailError, setOfficialEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgNameError, setOrgNameError] = useState("");
  const [orgType, setOrgType] = useState("");
  const [orgTypeError, setOrgTypeError] = useState("");
  const [activeTab, setActiveTab] = useState("candidate");
  const [isLoading, setIsLoading] = useState(false);
  const [orgTypeOptions, setOrgTypeOptions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getOrganizationTypeDate();
  }, []);

  const getOrganizationTypeDate = async () => {
    try {
      const response = await getOrganizationType();
      setOrgTypeOptions(response?.data?.data || []);
    } catch (error) {
      console.error("error", error);
    }
  };

  const handleSubmit = async () => {
    const fnameValidate = nameValidator(fname);
    const lnameValidate = nameValidator(lname);
    const phoneValidate = phoneValidation(phone);
    const emailValidate =
      activeTab === "recruiter"
        ? officialEmailValidator(officialEmail)
        : emailValidator(email);
    const passwordValidate = passwordValidator(password);
    const confirmPasswordValidate = confirmPasswordValidation(
      password,
      confirmPassword
    );
    const orgNameValidate =
      activeTab === "recruiter" ? orgNameValidation(orgName) : "";
    const orgTypeValidate =
      activeTab === "recruiter" ? orgTypeValidation(orgType) : "";

    setFnameError(fnameValidate);
    setLnameError(lnameValidate);
    setPhoneError(phoneValidate);
    setEmailError(emailValidate);
    setOfficialEmailError(emailValidate);
    setPasswordError(passwordValidate);
    setConfirmPasswordError(confirmPasswordValidate);
    setOrgNameError(orgNameValidate);
    setOrgTypeError(orgTypeValidate);

    if (
      fnameValidate ||
      lnameValidate ||
      phoneValidate ||
      emailValidate ||
      passwordValidate ||
      confirmPasswordValidate ||
      orgNameValidate ||
      orgTypeValidate
    )
      return;

    const registerload = {
      first_name: fname,
      last_name: lname,
      phone_code: "+91",
      phone: phone,
      email: activeTab === "recruiter" ? officialEmail : email,
      password: password,
      organization: activeTab === "recruiter" ? orgName : null,
      organization_type_id: activeTab === "recruiter" ? orgType : null,
      role_id:
        activeTab === "candidate" ? 2 : activeTab === "recruiter" ? 3 : 1,
    };

    try {
      setIsLoading(true);
      const response = await register(registerload);
      
      setTimeout(() => {
        setIsLoading(false);
        message.success(
          `${activeTab === "candidate" ? "Candidate" : "Recruiter"
          } registered successfully!`
        );
        navigate("/login");
      }, 1500);
    } catch (error) {
      setIsLoading(false);
      console.error("Error", error);
      message.error(error.response?.data?.details || "Registration failed. Please try again.");
    }
  };

  const tabItems = [
    {
      key: "candidate",
      label: "Candidate",
    },
    {
      key: "recruiter",
      label: "Recruiter",
    },
  ];

  useEffect(() => {
    setEmail("");
    setPassword("");
    setFname("");
    setLname("");
    setConfirmPassword("");
    setPhone("");
    setOrgName("");
    setOrgType("");
  }, [activeTab]);

  return (
    <div className="register-page-wrapper">
      <div className="circle-blur circle-1"></div>
      <div className="circle-blur circle-2"></div>
      
      <div className="register-main-container">
        <Row>
          <Col xs={24} lg={12}>
            <div className="register-form-side">
              <div style={{ marginBottom: 32 }}>
                <Title level={1} className="join-title">
                  Join CareerFast!
                </Title>
                <Text className="join-subtitle">
                  {activeTab === "candidate"
                    ? "Start your career journey with us today."
                    : "Find the best talent for your organization."}
                </Text>
              </div>

              <Tabs
                activeKey={activeTab}
                onChange={(value) => {
                  setActiveTab(value);
                  setFnameError("");
                  setLnameError("");
                  setEmailError("");
                  setOfficialEmailError("");
                  setPhoneError("");
                  setPasswordError("");
                  setConfirmPasswordError("");
                  setOrgNameError("");
                  setOrgTypeError("");
                  form.resetFields();
                }}
                centered
                size="large"
                className="register-tabs"
                items={tabItems}
              />

              <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <div className="form-grid-row">
                  <CommonInputField
                    label="First Name"
                    name="fname"
                    mandatory={true}
                    placeholder="John"
                    prefix={<UserOutlined style={{ color: "#a0aec0" }} />}
                    value={fname}
                    onChange={(e) => {
                      setFname(e.target.value);
                      setFnameError(nameValidator(e.target.value));
                    }}
                    error={fnameError}
                  />

                  <CommonInputField
                    label="Last Name"
                    name="lname"
                    mandatory={true}
                    placeholder="Doe"
                    prefix={<UserOutlined style={{ color: "#a0aec0" }} />}
                    value={lname}
                    onChange={(e) => {
                      setLname(e.target.value);
                      setLnameError(nameValidator(e.target.value));
                    }}
                    error={lnameError}
                  />

                  <CommonInputField
                    label="Phone Number"
                    name="phone"
                    mandatory={true}
                    placeholder="9876543210"
                    prefix={<PhoneOutlined style={{ color: "#a0aec0" }} />}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setPhoneError(phoneValidation(e.target.value));
                    }}
                    error={phoneError}
                  />

                  {activeTab === "recruiter" ? (
                    <CommonInputField
                      label="Official Email"
                      name="officialEmail"
                      mandatory={true}
                      placeholder="hr@company.com"
                      prefix={<MailOutlined style={{ color: "#a0aec0" }} />}
                      value={officialEmail}
                      onChange={(e) => {
                        setOfficialEmail(e.target.value);
                        setOfficialEmailError(officialEmailValidator(e.target.value));
                      }}
                      error={officialEmailError}
                    />
                  ) : (
                    <CommonInputField
                      label="Email Address"
                      name="email"
                      mandatory={true}
                      placeholder="john@example.com"
                      prefix={<MailOutlined style={{ color: "#a0aec0" }} />}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError(emailValidator(e.target.value));
                      }}
                      error={emailError}
                    />
                  )}

                  {activeTab === "recruiter" && (
                    <>
                      <CommonInputField
                        label="Organization"
                        name="orgName"
                        mandatory={true}
                        placeholder="Company Name Ltd."
                        prefix={<HomeOutlined style={{ color: "#a0aec0" }} />}
                        value={orgName}
                        onChange={(e) => {
                          setOrgName(e.target.value);
                          setOrgNameError(orgNameValidation(e.target.value));
                        }}
                        error={orgNameError}
                      />
                      <CommonSelectField
                        label="Type"
                        name="orgType"
                        mandatory={true}
                        placeholder="Select Industry"
                        prefix={<SolutionOutlined style={{ color: "#a0aec0" }} />}
                        value={orgType}
                        options={orgTypeOptions}
                        onChange={(value) => {
                          setOrgType(value);
                          setOrgTypeError(orgTypeValidation(value));
                        }}
                        error={orgTypeError}
                      />
                    </>
                  )}

                  <CommonPasswordField
                    label="Password"
                    name="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError(passwordValidator(e.target.value));
                    }}
                    error={passwordError}
                    mandatory={true}
                    min={8}
                  />

                  <CommonPasswordField
                    label="Confirm Password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmPasswordError(
                        confirmPasswordValidation(password, e.target.value)
                      );
                    }}
                    error={confirmPasswordError}
                    mandatory={true}
                    min={8}
                  />
                </div>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={isLoading}
                  className="premium-register-btn"
                >
                  {isLoading
                    ? "Creating Account..."
                    : `Create ${activeTab === "candidate" ? "Candidate" : "Recruiter"} Account`}
                </Button>

                <div className="signin-prompt">
                  Already have an account?
                  <NextLink href="/login" className="signin-link">
                    Sign in now
                  </NextLink>
                </div>
              </Form>
            </div>
          </Col>

          <Col xs={0} lg={12}>
            <div className="register-image-side" style={{ minHeight: '100%', height: '100%' }}>
               <img src={getImageUrl(loginImage)} alt="Registration illustration" />
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default RegisterPage;
