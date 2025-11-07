import React from "react";
import {
    View,
    TextInput,
    TouchableOpacity,
    Text,
    Image,
    StyleSheet,
    StyleProp,
    ViewStyle,
    TextStyle,
    ImageStyle
} from "react-native";
import { FontAwesome } from '@expo/vector-icons';

interface PostFormStyles {
    form: StyleProp<ViewStyle>;
    input: StyleProp<TextStyle>;
    formRow: StyleProp<ViewStyle>;
    imageButton: StyleProp<ViewStyle>;
    publishButton: StyleProp<ViewStyle>;
    previewContainer: StyleProp<ViewStyle>;
    previewImage: StyleProp<ImageStyle>;
    removeImageButton: StyleProp<ViewStyle>;
}

interface PostFormProps {
    conteudo: string;
    onChangeConteudo: (text: string) => void;
    onPickImage: () => void;
    onPublish: () => void;
    previewMidia: string | null;
    onRemoveImage: () => void;
}

const NewPostForm: React.FC<PostFormProps> = ({
    conteudo,
    onChangeConteudo,
    onPickImage,
    onPublish,
    previewMidia,
    onRemoveImage,

}) => (
    <View style={styles.form}>
        <TextInput
            style={styles.input}
            placeholder="No que está pensando?"
            value={conteudo}
            onChangeText={onChangeConteudo}
            placeholderTextColor="#999"
        />
        <View style={styles.formRow}>
            <TouchableOpacity style={styles.imageButton} onPress={onPickImage}>
                <FontAwesome name="image" size={20} color="#EC68AA" />
                <Text style={{ color: "#EC68AA", marginLeft: 6 }}>Adicionar imagem</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.publishButton} onPress={onPublish}>
                <FontAwesome name="send" size={18} color="#fff" />
                <Text style={{ color: "#fff", marginLeft: 6 }}>Publicar</Text>
            </TouchableOpacity>
        </View>
        {previewMidia && (
            <View style={styles.previewContainer}>
                <Image source={{ uri: previewMidia }} style={styles.previewImage} />
                <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={onRemoveImage}
                >
                    <Text style={{ color: "#fff" }}>×</Text>
                </TouchableOpacity>
            </View>
        )}
    </View>
);

 const styles = StyleSheet.create({
    form: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginVertical: 10,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 3,
    },
    input: {
        borderColor: "#ccc",
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: "#333",
        marginBottom: 12,
        minHeight: 50,
        textAlignVertical: "top",
    },
    formRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    imageButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FDECF4",
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    publishButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EC68AA",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    previewContainer: {
        position: "relative",
        marginTop: 12,
        borderRadius: 8,
        overflow: "hidden",
    },
    previewImage: {
        width: "100%",
        height: 200,
        borderRadius: 8,
    },
    removeImageButton: {
        position: "absolute",
        top: 8,
        right: 8,
        backgroundColor: "rgba(0,0,0,0.6)",
        borderRadius: 12,
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
});

export default NewPostForm;
