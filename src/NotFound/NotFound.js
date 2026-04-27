'use client';
import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import logo from "../images/careerfastlogofinal.png";
import { getImageUrl } from "../utils/getImageUrl";
import "../css/NotFound.css";
import { useNavigate } from "@/routing-shim";

const NotFound = () => {
  const controls = useAnimation();
  const [ref, inView] = useInView();
  const navigate = useNavigate();

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
  }, [controls, inView]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        damping: 10,
        stiffness: 100,
      },
    },
  };

  const logoVariants = {
    hover: {
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.8 },
    },
    tap: { scale: 0.95 },
  };

  const pathVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0,
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 2,
        ease: "easeInOut",
      },
    },
  };

  return (
    <div className="not-found-container">
      {/* Animated background elements */}
      <div className="bg-shapes">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="shape"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.3, 0],
              scale: [0, 1.5, 0],
              x: Math.random() * 100 - 50,
              y: Math.random() * 100 - 50,
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: "reverse",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <motion.div
        ref={ref}
        className="content"
        initial="hidden"
        animate={controls}
        variants={containerVariants}
      >
        {/* Animated logo */}
        <motion.div variants={itemVariants} whileHover="hover" whileTap="tap">
          <motion.img
            src={getImageUrl(logo)}
            alt="CareerFast Logo"
            className="logo"
            variants={logoVariants}
          />
        </motion.div>

        {/* 404 text with animation */}
        <motion.h1 variants={itemVariants} className="title">
          <motion.span
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          >
            404
          </motion.span>
        </motion.h1>

        <motion.p variants={itemVariants} className="subtitle">
          Oops! The page you're looking for has vanished into the digital void.
        </motion.p>

        {/* SVG illustration */}
        <motion.div variants={itemVariants} className="illustration">
          <svg viewBox="0 0 200 120" width="100%" height="auto">
            <motion.circle
              cx="100"
              cy="60"
              r="40"
              fill="none"
              stroke="white"
              strokeWidth="1"
              variants={pathVariants}
            />
            <motion.path
              d="M70 60 Q100 30 130 60"
              fill="none"
              stroke="white"
              strokeWidth="2"
              variants={pathVariants}
            />
            <motion.circle cx="85" cy="50" r="2" fill="white" variants={pathVariants} />
            <motion.circle cx="115" cy="50" r="2" fill="white" variants={pathVariants} />
          </svg>
        </motion.div>

        {/* Back home button with hover effect */}
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <a onClick={() => navigate("/")} className="back-home-button">
            Return to Reality
          </a>
        </motion.div>

        <motion.div variants={itemVariants} className="footer-links">
          <a onClick={() => navigate("/jobs")} className="link">Find Jobs</a>
          <span className="separator">•</span>
          <a onClick={() => navigate("/contact")} className="link">Contact Support</a>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default NotFound;
