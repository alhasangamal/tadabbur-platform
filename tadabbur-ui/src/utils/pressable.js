/** Lets a clickable card be reached and opened with the keyboard too. */
export const pressable = (onPress) => ({
  role: 'button',
  tabIndex: 0,
  onClick: onPress,
  onKeyDown: (e) => {
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    onPress();
  },
});
