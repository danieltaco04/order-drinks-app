// Lets the app import the menu and translations from ../shared
const path = require("path")
const { getDefaultConfig } = require("expo/metro-config")

const config = getDefaultConfig(__dirname)
config.watchFolders = [path.resolve(__dirname, "../shared")]

module.exports = config
