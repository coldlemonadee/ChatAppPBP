// screens/ChatScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  auth,
  messagesCollection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  signOut,
  storage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "../firebase";
import { DocumentData } from "firebase/firestore";
import { launchImageLibrary, Asset } from "react-native-image-picker";

type ChatMessage = {
  id: string;
  text: string;
  user: string;
  imageUrl: string | null;
  createdAt?: any;
};

const ChatScreen: React.FC = () => {
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const currentUser = auth.currentUser;
  const userName = currentUser?.email ?? "Anon";

  // Load history dari local storage
  const loadLocalMessages = async () => {
    try {
      const json = await AsyncStorage.getItem("chatMessages");
      if (json) {
        const parsed = JSON.parse(json) as ChatMessage[];
        setMessages(parsed);
      }
    } catch (e) {
      console.log("Gagal load history:", e);
    }
  };

  // Simpan history ke local storage
  const saveLocalMessages = async (msgs: ChatMessage[]) => {
    try {
      await AsyncStorage.setItem("chatMessages", JSON.stringify(msgs));
    } catch (e) {
      console.log("Gagal simpan history:", e);
    }
  };

  useEffect(() => {
    // pertama kali: tampilkan history lokal dulu
    loadLocalMessages();

    // lalu dengarkan perubahan real-time dari Firestore
    const q = query(messagesCollection, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: ChatMessage[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data() as DocumentData & {
            text?: string;
            user?: string;
            imageUrl?: string | null;
            createdAt?: any;
          };

          list.push({
            id: doc.id,
            text: data.text ?? "",
            user: data.user ?? "Unknown",
            imageUrl: data.imageUrl ?? null,
            createdAt: data.createdAt,
          });
        });
        setMessages(list);
        saveLocalMessages(list);
      },
      (error) => {
        console.log("Error snapshot (mungkin offline):", error);
      }
    );

    return unsubscribe;
  }, []);

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      await addDoc(messagesCollection, {
        text: message,
        user: userName,
        imageUrl: null,
        createdAt: serverTimestamp(),
      });
      setMessage("");
    } catch (e) {
      console.log("Gagal kirim pesan:", e);
    }
  };

  const sendImage = async () => {
    launchImageLibrary(
      { mediaType: "photo", selectionLimit: 1 },
      async (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log("ImagePicker Error:", response.errorMessage);
          return;
        }

        const asset: Asset | undefined = response.assets?.[0];
        if (!asset || !asset.uri) return;

        try {
          const fileName = asset.fileName ?? `img_${Date.now()}.jpg`;

          const res = await fetch(asset.uri);
          const blob = await res.blob();

          const imageRef = ref(storage, `chat_images/${fileName}`);
          await uploadBytes(imageRef, blob);
          const downloadUrl = await getDownloadURL(imageRef);

          await addDoc(messagesCollection, {
            text: "",
            user: userName,
            imageUrl: downloadUrl,
            createdAt: serverTimestamp(),
          });
        } catch (e) {
          console.log("Gagal upload gambar:", e);
        }
      }
    );
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.log("Gagal logout:", e);
    }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMe = item.user === userName;

    return (
      <View
        style={[
          styles.msgBox,
          isMe ? styles.myMsg : styles.otherMsg,
        ]}
      >
        <Text style={styles.sender}>{item.user}</Text>
        {item.text ? <Text>{item.text}</Text> : null}
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Login sebagai: {userName}</Text>
        <Button title="Logout" onPress={handleLogout} />
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Kirim" onPress={sendMessage} />
      </View>

      <View style={styles.imageRow}>
        <Button title="Upload Gambar" onPress={sendImage} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: "80%",
  },
  myMsg: {
    backgroundColor: "#d1f0ff",
    alignSelf: "flex-end",
  },
  otherMsg: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  sender: {
    fontWeight: "bold",
    marginBottom: 2,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    marginRight: 10,
    padding: 8,
    borderRadius: 6,
  },
  imageRow: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  headerText: {
    fontSize: 12,
  },
  image: {
    width: 160,
    height: 160,
    marginTop: 6,
    borderRadius: 8,
  },
});

export default ChatScreen;
