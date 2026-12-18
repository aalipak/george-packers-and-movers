import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaHome,
  FaInfoCircle,
  FaTools,
  FaCommentDots,
  FaEnvelope
} from 'react-icons/fa';
import './Header.css';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [truckStop, setTruckStop] = useState('500px');
  const logoSectionRef = useRef(null);
  const companyNameRef = useRef(null);
  const truckRef = useRef(null);
  const truckFrameRef = useRef(null);
  const truckPositionRef = useRef(0);
  const truckLastFrameRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const updateTruckStop = () => {
      if (!logoSectionRef.current || !companyNameRef.current) return;

      const logoRect = logoSectionRef.current.getBoundingClientRect();
      const nameRect = companyNameRef.current.getBoundingClientRect();
      setTruckStop(`${Math.max(0, nameRect.right - logoRect.left + 8)}px`);
    };

    updateTruckStop();
    window.addEventListener('resize', updateTruckStop);
    return () => window.removeEventListener('resize', updateTruckStop);
  }, []);

  useEffect(() => () => {
    if (truckFrameRef.current) cancelAnimationFrame(truckFrameRef.current);
  }, []);

  const getTruckPosition = (truck) => {
    const computed = window.getComputedStyle(truck);
    const matrix = new DOMMatrixReadOnly(computed.transform);
    return Number.isFinite(matrix.m41) ? matrix.m41 : 0;
  };

  const startTruckHover = () => {
    const truck = truckRef.current;
    if (!truck) return;

    if (truckFrameRef.current) {
      cancelAnimationFrame(truckFrameRef.current);
      truckFrameRef.current = null;
    }

    truckPositionRef.current = getTruckPosition(truck);
    truck.style.animation = 'none';
    truck.style.willChange = 'transform';
    truck.style.transform = `translate3d(${truckPositionRef.current.toFixed(2)}px, 0, 0)`;
    truckLastFrameRef.current = null;

    const moveTruck = (timestamp) => {
      if (truckLastFrameRef.current === null) {
        truckLastFrameRef.current = timestamp;
      }

      const elapsed = Math.min((timestamp - truckLastFrameRef.current) / 1000, 0.05);
      truckLastFrameRef.current = timestamp;
      truckPositionRef.current += elapsed * 140;

      const truckWidth = truck.getBoundingClientRect().width;
      if (truckPositionRef.current > window.innerWidth + truckWidth) {
        truckPositionRef.current = -truckWidth;
      }

      truck.style.transform = `translate3d(${truckPositionRef.current.toFixed(2)}px, 0, 0)`;
      truckFrameRef.current = requestAnimationFrame(moveTruck);
    };

    truckFrameRef.current = requestAnimationFrame(moveTruck);
  };

  const stopTruckHover = () => {
    if (truckFrameRef.current) {
      cancelAnimationFrame(truckFrameRef.current);
      truckFrameRef.current = null;
    }

    const truck = truckRef.current;
    if (truck) {
      truck.style.animation = 'none';
      truck.style.willChange = 'auto';
      truck.style.transform = `translate3d(${truckPositionRef.current.toFixed(2)}px, 0, 0)`;
    }
  };

  const navItems = [
    { path: '/', label: 'Home', icon: <FaHome /> },
    { path: '/about', label: 'About Us', icon: <FaInfoCircle /> },
    { path: '/services', label: 'Services', icon: <FaTools /> },
    { path: '/testimonials', label: 'Testimonials', icon: <FaCommentDots /> },
    { path: '/contact', label: 'Contact Us', icon: <FaEnvelope /> }
  ];

  return (
    <motion.header 
      key={location.pathname}
      className={`header ${isScrolled ? 'scrolled' : ''}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="header-container">
        <Link to="/" className="logo-section" ref={logoSectionRef}>
          <div
            className="logo-icon"
            ref={truckRef}
            style={{ '--truck-stop': truckStop }}
            onPointerEnter={startTruckHover}
            onPointerLeave={stopTruckHover}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" fill="#ffd700"/>
            </svg>
          </div>
          <h1 className="company-name" ref={companyNameRef}>George Packers & Movers</h1>
        </Link>

        <nav className="nav-menu">
          <ul className="nav-list">
            {navItems.map((item) => (
              <motion.li 
                key={item.path}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link 
                  to={item.path} 
                  className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                  aria-label={item.label}
                  title={item.label}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </nav>
      </div>
    </motion.header>
  );
};

export default Header; 