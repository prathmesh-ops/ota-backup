export const getRandomGradient = () => {
    const colors = [
      "#211F20", "#8A091D", "#DE9970", "#E8DCCC", "#3498db",
      "#9b59b6", "#e74c3c", "#2ecc71", "#f1c40f", "#34495e"
    ];
    
    // Shuffle colors
    const shuffled = [...colors].sort(() => Math.random() - 0.5);
    
    return `linear-gradient(101.93deg, ${shuffled[0]} 27.25%, ${shuffled[1]} 68.27%, ${shuffled[2]} 98.66%, ${shuffled[3]} 127.82%)`;
  };