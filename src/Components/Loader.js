'use client';
import React from 'react';
import { motion } from 'framer-motion';

const Loader = () => {
  return (
    <div className="hp-loader-container">
      <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="hp-loader-content"
      >
        <img src="/careerfast-training-logo.png" alt="CareerFast Logo" className="hp-loader-logo" />

        <div className="hp-loader-dots">
          <div className="hp-loader-dot"></div>
          <div className="hp-loader-dot"></div>
          <div className="hp-loader-dot"></div>
        </div>
      </motion.div>

      <style jsx>{`
        .hp-loader-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.98);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 99999;
          backdrop-filter: blur(10px);
        }

        .hp-loader-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .hp-loader-logo {
          width: 220px;
          margin-bottom: 32px;
          object-fit: contain;
        }

        .hp-loader-dots {
          display: flex;
          gap: 10px;
          justify-content: center;
        }

        .hp-loader-dot {
          width: 12px;
          height: 12px;
          background: #ff7300;
          border-radius: 50%;
          animation: hp-bounce 0.6s infinite;
        }

        .hp-loader-dot:nth-child(2) {
          animation-delay: 0.2s;
        }

        .hp-loader-dot:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes hp-bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
};

export default Loader;
