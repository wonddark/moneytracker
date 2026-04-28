module.exports = {
  presets: ["module:@react-native/babel-preset"],
  plugins: [
    ["react-native-unistyles/plugin", { root: "src" }],
    ["inline-import", { extensions: [".sql"] }],
    "react-native-reanimated/plugin",
  ],
};
