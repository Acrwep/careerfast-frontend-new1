'use client';
import React from 'react';
import { motion } from 'framer-motion';

const Loader = () => {
  return (
    <div className="hp-loader-container">
      <motion.div
          initial={{ opacity: 0.3, scale: 0.95 }}
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1, 0.95] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="hp-loader-content"
      >
        <img src="/careerfast-training-logo.png" alt="CareerFast Logo" className="hp-loader-logo" />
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
          margin-bottom: 0px;
          object-fit: contain;
        }
      `}</style>
    </div>
  );
};

export default Loader;
