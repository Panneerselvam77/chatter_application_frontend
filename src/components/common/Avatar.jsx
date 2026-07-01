// src/components/common/Avatar.jsx
import React from 'react';

const Avatar = ({ src, username, size = 'md', className = '' }) => {
  const sizeMap = { sm: 28, md: 36, lg: 48 };
  const px = sizeMap[size] || sizeMap.md;

  const initial = username ? username.charAt(0).toUpperCase() : '?';

  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className={`cb-avatar ${className}`}
        style={{ width: px, height: px }}
        onError={(e) => { e.target.style.display = 'none'; }}
      />
    );
  }

  return (
    <div
      className={`cb-avatar-placeholder ${className}`}
      style={{ width: px, height: px, fontSize: px * 0.35 }}
      title={username}
    >
      {initial}
    </div>
  );
};

export default Avatar;
