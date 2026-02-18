import { StyleSheet } from "react-native";

export const sessionStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0f1115",
  },

  container: {
    padding: 20,
    gap: 20,
  },

  title: {
    color: "#eaeaea",
    fontSize: 24,
    fontWeight: "600",
  },

  cardWrapper: {
    borderWidth: 1,
    borderColor: "#1f222a",
    borderRadius: 16,
    position: "relative",
  },

  selectedCard: {
    borderColor: "#4a90e2",
  },

  playingCard: {
    borderColor: "#22c55e",
  },

  playingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#22c55e",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  playingText: {
    color: "#000",
    fontSize: 11,
    fontWeight: "700",
  },

  actionContainer: {
    marginTop: 12,
    gap: 10,
  },

  button: {
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#1c1f26",
    alignItems: "center",
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  suggestBox: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#15181f",
  },

  suggestTitle: {
    color: "#9aa4b2",
    marginBottom: 8,
    fontSize: 13,
  },
});
