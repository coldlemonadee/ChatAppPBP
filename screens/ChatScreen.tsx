// screens/ChatScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  messagesCollection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import { DocumentData } from "firebase/firestore";

type ChatMessage = {
  id: string;
  text: string;
  user: string;
  createdAt?: any;
};

type Props = {
  navigation: any;
};

const ChatScreen: React.FC<Props> = ({ navigation }) => {
  const [userName, setUserName] = useState<string>("Anon");
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem("currentUserEmail");
        if (savedEmail) setUserName(savedEmail);

        const local = await AsyncStorage.getItem("chatMessages");
        if (local) {
          const parsed = JSON.parse(local) as ChatMessage[];
          setMessages(parsed);
        }
      } catch (e) {
        console.log("Gagal load awal:", e);
      }

      const q = query(messagesCollection, orderBy("createdAt", "asc"));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list: ChatMessage[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data() as DocumentData & {
              text?: string;
              user?: string;
              createdAt?: any;
            };

            list.push({
              id: doc.id,
              text: data.text ?? "",
              user: data.user ?? "Unknown",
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
    };

    const unsubPromise = init();

    return () => {
      Promise.resolve(unsubPromise).then((unsub: any) => {
        if (typeof unsub === "function") unsub();
      });
    };
  }, []);

  const saveLocalMessages = async (msgs: ChatMessage[]) => {
    try {
      await AsyncStorage.setItem("chatMessages", JSON.stringify(msgs));
    } catch (e) {
      console.log("Gagal simpan history:", e);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      await addDoc(messagesCollection, {
        text: message,
        user: userName,
        createdAt: serverTimestamp(),
      });
      setMessage("");
    } catch (e) {
      console.log("Gagal kirim pesan:", e);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("currentUserEmail");
      await AsyncStorage.removeItem("currentUserPassword");
    } catch (e) {
      console.log("Gagal hapus data user:", e);
    }
    navigation.replace("Login");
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
        <Text>{item.text}</Text>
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
});

export default ChatScreen;
