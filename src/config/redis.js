const { createClient } = require("redis");

const redisClient = createClient({
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,

    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT)
    }
});

redisClient.on("connect", () => {
    console.log("✅ Redis Connected");
});

redisClient.on("error", (err) => {
    console.error("Redis Error:", err);
});

module.exports = redisClient;






















// const { createClient } = require("redis");

// const redisClient = createClient({
//     username: process.env.REDIS_USERNAME,
//     password: process.env.REDIS_PASSWORD,
//     socket: {
//         host: process.env.REDIS_HOST,
//         port: Number(process.env.REDIS_PORT)
//     }
// });

// redisClient.on("connect", () => {
//     console.log("✅ Redis Connected");
// });

// redisClient.on("error", (err) => {
//     console.error("Redis Error:", err);
// });

// module.exports = redisClient;


// const { createClient } = require('redis');

// const redisClient = createClient({
//     username: 'default',
//     password: process.env.REDIS_PASSWORD,
//     socket: {
//         host: 'redis-14667.crce286.ap-south-1-1.ec2.cloud.redislabs.com',
//         port: 14667
//     }
// });

// // ✅ MUST HAVE (otherwise silent failure)
// redisClient.on('connect', () => {
//     console.log('Redis Connected');
// });

// redisClient.on('error', (err) => {
//     console.log('Redis Error:', err);
// });

// module.exports = redisClient;




// const {createClient} = require('redis');

// // import { createClient } from 'redis';

// const redisClient = createClient({
//     username: 'default',
//     password: 'BfpGCFR2csKqmeBv4dlHOMwltfHPu7S5',
//     socket: {
//         host: 'redis-14667.crce286.ap-south-1-1.ec2.cloud.redislabs.com',
//         port: 14667
//     }
// });







// module.exports = redisClient;