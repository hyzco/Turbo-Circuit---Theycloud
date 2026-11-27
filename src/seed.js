const builtin = (id, title, category, icon, description) => ({
  id,
  title,
  category,
  icon,
  description,
  source: 'builtin',
  url: `/games/${id}/`,
  plays: 0,
  createdAt: new Date().toISOString(),
});

export const seedGames = () => [
  builtin('yilan', 'Yılan', 'beceri', '🐍', 'Elmaları topla, büyü ve kendine çarpma.'),
  builtin('hafiza', 'Hafıza Kartları', 'zeka', '🧠', 'Eşleşen kartları en az hamlede bul.'),
  builtin('balon', 'Balon Patlatma', 'beceri', '🎈', '30 saniyede en çok balonu patlat.'),
];
