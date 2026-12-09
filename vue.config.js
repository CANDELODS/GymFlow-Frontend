const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,

  devServer:{
    host: "gymflow.test",
    port: 8080,
  },
  
});
