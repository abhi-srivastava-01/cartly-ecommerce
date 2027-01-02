export const toUserDTO = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  age: user.age,
  mobileNumber: user.mobileNumber,
  address: user.address,
  avatar: user.avatar,
  sellerProfile: user.sellerProfile,
});
