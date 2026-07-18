import React from 'react';
import { View, TextInput, TextInputProps, StyleSheet } from 'react-native';
import Icons from '../../assets/icons';
import C from '../../constants/colors';

interface SearchBarProps extends TextInputProps {
  containerStyle?: any;
}

export function SearchBar({ containerStyle, style, ...props }: SearchBarProps) {
  return (
    <View style={[styles.searchBar, containerStyle]}>
      {Icons.search()}
      <TextInput
        placeholderTextColor={C.textMuted}
        style={[styles.searchInput, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.borderMed,
    borderRadius: 13,
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: C.text,
    fontSize: 14,
    padding: 0, // fixes vertical offsets
  },
});

export default SearchBar;
