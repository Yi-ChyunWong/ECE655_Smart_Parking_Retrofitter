    import React from "react";
    import { View, TextInput, StyleSheet } from "react-native";
    import { Ionicons } from "@expo/vector-icons";

    interface SearchBarProps {
        value: string;
        onChangeText: (text: string) => void;
        placeholder?: string;
    }

    export default function SearchBar({ value, onChangeText, placeholder = "Search" }: SearchBarProps) {
        return (
            <View style={styles.container}>
                <Ionicons name="search" size={20} color="black" style={styles.icon} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor="#999"
                    value={value}
                    onChangeText={onChangeText}
                />
            </View>
        );
    }
    const styles = StyleSheet.create({
        container: {
            flexDirection: "row",
            alignItems: "center",
            borderColor: "black",
            borderWidth: 1,
            borderRadius: 8,
            paddingHorizontal: 10,
            height: 50,
            backgroundColor: "white",
            marginTop: 10,
        },
        icon: {
            marginRight: 6,
        },
        input: {
            flex: 1,
            fontSize: 16,
        },
    });