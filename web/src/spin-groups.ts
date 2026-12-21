export const spinGroups = ['USp', 'SSp', 'CSp', 'LSp', 'CoSp'].map(type => ({
  type,
  variants: [type, 'C' + type, 'F' + type, 'FC' + type],
}));
