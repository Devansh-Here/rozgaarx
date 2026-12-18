export const isOnboarded = () => sessionStorage.getItem("rx_onboarded") === "1";
export const markOnboarded = () => sessionStorage.setItem("rx_onboarded", "1");
export type Mode = "self" | "assisted";
export const setMode = (m: Mode) => sessionStorage.setItem("rx_mode", m);
export const getMode = (): Mode => (sessionStorage.getItem("rx_mode") as Mode) || "self";