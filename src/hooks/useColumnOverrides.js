import { useState } from 'react';
import { SYSTEM_STATE_DEFAULT_COLORS } from '../data/constants';

export function useColumnOverrides() {
  const [userOverrides, setUserOverrides] = useState({});
  const [previewOverrides, setPreviewOverrides] = useState(null);

  function getEffectiveColor(columnId) {
    return previewOverrides?.[columnId]?.custom_color
      || userOverrides[columnId]?.custom_color
      || SYSTEM_STATE_DEFAULT_COLORS[columnId]
      || '#6c757d';
  }

  function getEffectiveLabel(columnId, defaultLabel) {
    return previewOverrides?.[columnId]?.custom_label
      || userOverrides[columnId]?.custom_label
      || defaultLabel;
  }

  function isColumnHidden(columnId) {
    return previewOverrides?.[columnId]?.is_hidden
      ?? userOverrides[columnId]?.is_hidden
      ?? false;
  }

  function saveOverrides(overrides) {
    setUserOverrides(overrides);
    setPreviewOverrides(null);
  }

  function resetAllOverrides() {
    setUserOverrides({});
    setPreviewOverrides(null);
  }

  return {
    userOverrides,
    setPreviewOverrides,
    getEffectiveColor,
    getEffectiveLabel,
    isColumnHidden,
    saveOverrides,
    resetAllOverrides,
  };
}
