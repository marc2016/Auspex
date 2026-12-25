import React from 'react';
import logoSvg from '../../../assets/icon.svg?raw';

/** The Auspex logo, inlined so that it needs no request from the webview. Decorative: the name stands next to it. */
export const Logo: React.FC<{ size: number }> = ({ size }) => (
  <span
    className="auspex-logo"
    aria-hidden="true"
    style={{ width: size, height: size }}
    dangerouslySetInnerHTML={{ __html: logoSvg }}
  />
);
