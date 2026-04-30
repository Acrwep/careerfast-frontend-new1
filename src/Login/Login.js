'use client';
import React, { useEffect, useState } from "react";
import {
  Tabs,
  Form,
  Input,
  Button,
  Checkbox,
  Typography,
  Card,
  Divider,
  message,
  Col,
  Row,
  Modal,
} from "antd";
import { LockOutlined } from "@ant-design/icons";
import "../css/LoginPage.css";
import loginImage from "../images/login_image.png";
import loginBg from "../images/login_bg.png";
import { useNavigate, Link as NextLink } from "@/routing-shim"; // For navigation
import {
  confirmPasswordValidation,
  emailValidator,
  officialEmailValidator,
  passwordValidator,
} from "../Common/Validation";
import CommonInputField from "../Common/CommonInputField";
import CommonPasswordField from "../Common/CommonPasswordField";
import { getImageUrl } from "../utils/getImageUrl";
import { googleLogin, isProfileUpdated, login } from "../ApiService/action";
import {
  verifyOtp,
  forgotPassword,
  sendOtp,
  getRoles,
} from "../ApiService/action";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { requestForToken } from "../firebase/fireBase";

const { Title, Text, Link } = Typography;

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [officialEmailError, setOfficialEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [form] = Form.useForm();

  const [step, setStep] = useState(1);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpEmailError, setOtpEmailError] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [confirmNewPasswordError, setConfirmNewPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("candidate");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  const [roleOptions, setRoleOptions] = useState([]);
  const [roleId, setRoleId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // handled by Helmet
    setEmail("");
  }, [activeTab]);

  useEffect(() => {
    const storedEmail = localStorage.getItem("rememberedEmail");
    if (storedEmail) {
      console.log("remember me", storedEmail);
      setEmail(storedEmail);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    getRoleSData();
  }, []);

  useEffect(() => {
    getRoleId();
  }, [activeTab]);

  const showLoading = () => {
    setOpen(true);
    setLoading(false);
  };

  const closeModal = () => {
    setOpen(false);
  };

  const handleModalClose = () => {
    setOpen(false);
    setStep(1);
    setOtpEmail("");
    setNewPassword("");
    setOtp("");
    setNewPasswordError("");
  };

  const getRoleSData = async () => {
    try {
      const response = await getRoles();
      const roles = response.data.data || [];
      console.log("role id", roles);
      setRoleOptions(roles);
      const candidate = roles.find((role) => role.name === "CANDIDATE");
      const recruiter = roles.find((role) => role.name === "RECRUITER");
      console.log("recruiter", recruiter);
      if (activeTab === "candidate" && candidate) setRoleId(candidate.id);
      else if (activeTab === "recruiter" && recruiter) {
        setRoleId(recruiter.id);
      }
    } catch (error) {
      console.log("Role id error", error);
    }
  };

  const getRoleId = () => {
    if (roleOptions.length >= 1) {
      const candidate = roleOptions.find((role) => role.name === "CANDIDATE");
      const recruiter = roleOptions.find((role) => role.name === "RECRUITER");
      console.log("recruiter", recruiter);
      if (activeTab === "candidate" && candidate) setRoleId(candidate.id);
      else if (activeTab === "recruiter" && recruiter) {
        setRoleId(recruiter.id);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailValidate =
      activeTab === "recruiter"
        ? officialEmailValidator(officialEmail)
        : emailValidator(email);
    const passwordValidate = passwordValidator(password);

    if (rememberMe) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    if (emailValidate || passwordValidate) {
      setEmailError(emailValidate);
      setPasswordError(passwordValidate);
      setOfficialEmailError(emailValidate);
      return;
    }

    try {
      // ✅ Get FCM token correctly
      const fcm_token = await requestForToken();
      if (fcm_token) {
        localStorage.setItem("fcm_token", fcm_token);
      }

      const payload = {
        email: activeTab === "recruiter" ? officialEmail : email,
        password: password,
        role_id: roleId,
        fcm_token: fcm_token || localStorage.getItem("fcm_token"), // send to backend
      };

      const response = await login(payload);
      console.log("login response", response);

      const token = response.data.token;
      localStorage.setItem("AccessToken", token);

      const loginDetails = response.data.data[0];
      localStorage.setItem("loginDetails", JSON.stringify(loginDetails));

      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        message.success(
          `${activeTab === "candidate" ? "Candidate" : "Recruiter"
          } Login successfully!`
        );
      }, 1500);
    } catch (error) {
      console.log("login error", error);
      message.error(error?.response?.data?.details);
    } finally {
      setTimeout(() => {
        isProfileUpdatedData();
      }, 1500);
    }
  };

  const isProfileUpdatedData = async () => {
    const payload = {
      email: activeTab === "recruiter" ? officialEmail : email,
    };
    try {
      const response = await isProfileUpdated(payload);
      console.log("Redirecting", response);
      if (response?.data?.data === true) {
        navigate("/");
      } else {
        navigate("/profiledetails");
      }
    } catch (error) {
      console.log("not directing", error);
    }
  };

  // Step 1: Send OTP
  const handleSendOtp = async () => {
    const otpEmailValidate = emailValidator(otpEmail);
    if (otpEmailValidate) {
      setOtpEmailError(otpEmailValidate);
      return;
    }
    try {
      const payload = {
        email: otpEmail,
      };
      setLoading(true);
      const res = await sendOtp(payload);

      if (res?.data?.message) {
        message.success("OTP sent to your email");
        setStep(2);
      } else {
        message.error(res?.data?.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      message.error("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    try {
      const payload = {
        email: otpEmail,
        otp: otp,
      };
      setLoading(true);
      const res = await verifyOtp(payload);
      if (res?.data?.message) {
        message.success("OTP verified");
        setStep(3);
      } else {
        message.error(res?.data?.message || "Invalid OTP");
      }
    } catch (err) {
      console.error(err);
      message.error("Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async () => {
    const newPasswordValidate = passwordValidator(newPassword);
    const confirmNewPasswordValidate = confirmPasswordValidation(
      newPassword,
      confirmNewPassword
    );

    setNewPasswordError(newPasswordValidate);
    setConfirmNewPasswordError(confirmNewPasswordValidate);

    // Stop if validation fails
    if (newPasswordValidate || confirmNewPasswordValidate) return;
    setOtp("");
    try {
      const payload = {
        email: otpEmail,
        password: newPassword,
      };
      setLoading(true);
      const res = await forgotPassword(payload);
      if (res?.data?.message) {
        message.success("Password changed successfully");
        setTimeout(() => {
          handleModalClose(); // close & reset
        }, 1000);
      } else {
        message.error(res?.data?.message || "Failed to change password");
      }
    } catch (err) {
      console.error(err);
      message.error("Error resetting password");
    } finally {
      setLoading(false);
    }
  };

  const tabItems = [
    {
      key: "candidate",
      label: (
        <span className="tab-label" style={{ padding: "0 24px" }}>
          Candidate Login
        </span>
      ),
    },
    {
      key: "recruiter",
      label: (
        <span className="tab-label" style={{ padding: "0 24px" }}>
          Recruiter Login
        </span>
      ),
    },
  ];

  const handleGoogleLoginSuccess = async (credentialResponse) => {
    try {
      const { credential } = credentialResponse || {};
      if (!credential) {
        message.error("Google login failed. No token received.");
        return;
      }

      // Decode client side (optional, just for debugging)
      const decoded = jwtDecode(credential);
      console.log("Google user decoded:", decoded);

      // Call backend
      const response = await googleLogin({ token: credential });
      const token = response.data.token;
      const userData = response.data.user;

      localStorage.setItem("AccessToken", token);
      localStorage.setItem("loginDetails", JSON.stringify(userData));

      message.success("Google login successful!");

      // check profile status
      const profileResponse = await isProfileUpdated({ email: userData.email });
      if (profileResponse?.data?.data === true) {
        navigate("/");
      } else {
        navigate("/profiledetails");
      }
    } catch (error) {
      console.error("Google login error:", error);
      message.error("Google login failed. Please try again.");
    }
  };


  const handleGoogleLoginError = () => {
    console.log("Google login failed");
    message.error("Google login failed. Please try again.");
  };
  return (
    <div className="loginpage_container">
      <Row>
        <Col span={12}>
          {" "}
          <div className="floating_circle1"></div>
          <div
            style={{ height: 730, placeContent: "center" }}
            className="login-animation"
          >
            <Card className="login_card">
              <div style={{ textAlign: "center", marginBottom: 12 }}>
                <Title
                  level={2}
                  style={{ marginBottom: 8, fontWeight: 700, color: "#2d3748" }}
                >
                  Welcome to CareerFast!
                </Title>
                <Text type="secondary" style={{ fontSize: 16 }}>
                  Accelerate your{" "}
                  {activeTab === "candidate"
                    ? "career journey"
                    : "hiring process"}
                </Text>
              </div>

              <Tabs
                activeKey={activeTab}
                onChange={(value) => {
                  setActiveTab(value);
                  setEmail("");
                  setEmailError("");
                  setOfficialEmail("");
                  setOfficialEmailError("");
                  setPassword("");
                  setPasswordError("");
                  form.resetFields();
                }}
                centered
                size="large"
                tabBarStyle={{ marginBottom: 32 }}
                items={tabItems}
              />

              <Form form={form} className="login_form" layout="vertical">
                {activeTab === "candidate" && (
                  <div style={{ marginBottom: "4px" }}>
                    <CommonInputField
                      label="Email"
                      name="email"
                      mandatory={true}
                      placeholder="Enter your email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError(emailValidator(e.target.value));
                      }}
                      error={emailError}
                    />
                  </div>
                )}

                {activeTab === "recruiter" && (
                  <div style={{ marginBottom: "4px" }}>
                    <CommonInputField
                      label="Official Email"
                      name="officialemail"
                      mandatory={true}
                      placeholder="Enter your email"
                      type="email"
                      value={officialEmail}
                      onChange={(e) => {
                        setOfficialEmail(e.target.value);
                        setOfficialEmailError(
                          officialEmailValidator(e.target.value)
                        );
                      }}
                      error={officialEmailError}
                    />
                  </div>
                )}

                <CommonPasswordField
                  label="Password"
                  name="password"
                  placeholder="••••••••"
                  prefix={<LockOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError(passwordValidator(e.target.value));
                  }}
                  error={passwordError}
                  mandatory={true}
                  min={8}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 14,
                    marginTop: 6,
                  }}
                >
                  <Form.Item name="remember" noStyle>
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ fontWeight: 500 }}
                    >
                      Remember me
                    </Checkbox>
                  </Form.Item>
                  <Link
                    onClick={showLoading}
                    style={{ color: "#8d3ffb", fontWeight: 500 }}
                    className="hover-underline"
                  >
                    Forgot password?
                  </Link>
                </div>


                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    size="large"
                    onClick={handleSubmit}
                    loading={isLoading}
                    className="premium-button"
                  >
                    {isLoading
                      ? "Authenticating..."
                      : `Continue as ${activeTab === "candidate" ? "Candidate" : "Recruiter"
                      }`}
                  </Button>
                </Form.Item>

                <Divider style={{ color: "rgba(0,0,0,0.25)", fontSize: 14 }}>
                  or continue with
                </Divider>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 16,
                    marginBottom: 14,
                  }}
                >
                  <GoogleLogin
                    onSuccess={handleGoogleLoginSuccess}
                    onError={handleGoogleLoginError}
                    auto_select={true}
                    useOneTap={true}
                  />
                  <Button
                    shape="circle"
                    size="large"
                    className="social-button"
                    icon={
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/2991/2991148.png"
                        alt="Google"
                        style={{ width: 20 }}
                      />
                    }
                  />
                  <Button
                    shape="circle"
                    size="large"
                    className="social-button"
                    icon={
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/733/733547.png"
                        alt="Facebook"
                        style={{ width: 20 }}
                      />
                    }
                  />
                  <Button
                    shape="circle"
                    size="large"
                    className="social-button"
                    icon={
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png"
                        alt="Instagram"
                        style={{ width: 20 }}
                      />
                    }
                  />
                </div>

                <div style={{ textAlign: "center" }}>
                  <Text type="secondary" style={{ fontSize: 15 }}>
                    Don't have an account?{" "}
                    <NextLink
                      href="/register"
                      style={{ color: "#8d3ffb", fontWeight: 600 }}
                      className="hover-underline"
                    >
                      Sign up now
                    </NextLink>
                  </Text>
                </div>
              </Form>
            </Card>
          </div>
        </Col>

        <Modal
          title="Forgot Password"
          open={open}
          onCancel={handleModalClose}
          footer={null}
        >
          {step === 1 && (
            <>
              <CommonInputField
                label="Email"
                mandatory={true}
                placeholder={"Enter your valid email"}
                type="email"
                value={otpEmail}
                onChange={(e) => {
                  setOtpEmail(e.target.value);
                  setOtpEmailError(emailValidator(e.target.value));
                }}
                error={otpEmailError}
              />
              <div style={{ textAlign: "start" }}>
                <Button
                  style={{ marginTop: 5 }}
                  className="sendOtp"
                  type="primary"
                  loading={loading}
                  onClick={handleSendOtp}
                >
                  Send OTP
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Typography.Title level={5}>Enter OTP</Typography.Title>
              <Input.OTP value={otp} onChange={(val) => setOtp(val)} />
              <br></br>
              <div style={{ textAlign: "start" }}>
                <Button
                  style={{ marginTop: 20 }}
                  className="sendOtp"
                  type="primary"
                  loading={loading}
                  onClick={handleVerifyOtp}
                >
                  Verify OTP
                </Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <CommonPasswordField
                label="New Password"
                type="password"
                mandatory={true}
                value={newPassword}
                placeholder="••••••••"
                prefix={<LockOutlined style={{ color: "rgba(0,0,0,.25)" }} />}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setNewPasswordError(passwordValidator(e.target.value));
                }}
                error={newPasswordError}
              />

              <CommonPasswordField
                label="Confirm New Password"
                name="confirmNewPassword"
                placeholder="••••••••"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value);
                  setConfirmNewPasswordError(
                    confirmPasswordValidation(newPassword, e.target.value)
                  );
                }}
                error={confirmNewPasswordError}
                mandatory={true}
                min={8}
              />
              <div style={{ textAlign: "start" }}>
                <Button
                  style={{ marginTop: 14 }}
                  className="sendOtp"
                  type="primary"
                  loading={loading}
                  onClick={handleResetPassword}
                >
                  Change Password
                </Button>
              </div>
            </>
          )}
        </Modal>

        <Col span={12}>
          {" "}
          <div
            className="login_image"
            style={{
              backgroundImage: `url('${getImageUrl(loginBg)}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <img src={getImageUrl(loginImage)} alt="Login illustration"></img>
          </div>
          <div className="floating_circle2"></div>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;
