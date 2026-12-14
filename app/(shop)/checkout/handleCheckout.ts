// export interface AddressForm {
//   fullName: string;
//   phone: string;
//   email: string;
//   streetAddress: string;
//   city: string;
//   province: string;
//   postalCode: string;
//   notes: string;
// }

// export const initialPrimaryAddress: AddressForm = {
//   fullName: "",
//   phone: "",
//   email: "",
//   streetAddress: "",
//   city: "",
//   province: "",
//   postalCode: "",
//   notes: "",
// };

// export const initialSecondaryAddress: AddressForm = {
//   fullName: "",
//   phone: "",
//   email: "",
//   streetAddress: "",
//   city: "",
//   province: "",
//   postalCode: "",
//   notes: "",
// };

// export function handleProcessCheckout(
//     event: React.MouseEvent<HTMLButtonElement>
//   ): void {
//     event.preventDefault();

//     if (isSubmitting || cartItems.length === 0) return;

//     const requiredPrimaryFields = [
//       primaryAddress.fullName,
//       primaryAddress.phone,
//       primaryAddress.email,
//       primaryAddress.streetAddress,
//       primaryAddress.city,
//       primaryAddress.province,
//       primaryAddress.postalCode,
//     ];
//     const requiredSecondaryFields = useSecondaryAddress
//       ? [
//           secondaryAddress.fullName,
//           secondaryAddress.phone,
//           secondaryAddress.streetAddress,
//           secondaryAddress.city,
//           secondaryAddress.province,
//           secondaryAddress.postalCode,
//         ]
//       : [];

//     if (
//       [...requiredPrimaryFields, ...requiredSecondaryFields].some(
//         (value) => !value.trim()
//       )
//     ) {
//       window.alert("Mohon lengkapi semua informasi wajib sebelum checkout.");
//       return;
//     }

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryAddress.email)) {
//       window.alert("Mohon masukkan alamat email yang valid.");
//       return;
//     }

//     handleSubmitOrder(event as unknown as React.FormEvent);
//     // delete list item cart after checkout
//     // remove / upadte cartSlice
//   }

//   export const handleSubmitOrder = (e: React.FormEvent) => {
//       e.preventDefault();
//       if (cartItems.length === 0) return;
  
//       setIsSubmitting(true);
  
//       // Tentukan alamat aktif yang digunakan untuk pengiriman
//       const activeShippingAddress = useSecondaryAddress
//         ? secondaryAddress
//         : primaryAddress;
  
//       const orderPayload = {
//         personalInfo: primaryAddress,
//         shippingAddress: activeShippingAddress,
//         isUsingSecondaryAddress: useSecondaryAddress,
//         shippingMethod,
//         paymentMethod,
//         items: cartItems,
//         subtotal,
//         shippingCost,
//         grandTotal,
//       };
  
//       console.log("Order Payload siap dikirim ke API:", orderPayload);
  
//       setTimeout(() => {
//         setIsSubmitting(false);
//         setOrderSuccess(true);
//         // Opsional: dispatch(clearCart()) setelah berhasil checkout
//       }, 1000);
      
  
//     };
