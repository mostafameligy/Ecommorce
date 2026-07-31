export const envService = {
    PORT : process.env.PORT ?? 4000,
    uri :process.env.MONGO_URL,
    redisUrl:process.env.REDIS_URL,
    salt:process.env.SALT,
    userSignture :process.env.USER_SIGNETURE,
    userRefreshSignture:process.env.USER_REFRESH_SIGNETURE
}
// USER_SIGNETURE='userSigneture'
// ADMIN_SIGNETURE='adminSigneture'
// USER_REFRESH_SIGNETURE='userrefreshsigneture'
// ADMIN_REFRESH_SIGNETURE='adminRefreshSigneture'