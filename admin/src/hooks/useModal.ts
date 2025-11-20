import { useState, useCallback } from "react";

export const useModal = (initialState: boolean = false) => {
  const [isOpen, setIsOpen] = useState(initialState);
  const [isOpenSecond, setIsOpenSecond] = useState(initialState);
  const [isOpenThird, setIsOpenThird] = useState(initialState);


  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);
  const toggleModal = useCallback(() => setIsOpen((prev) => !prev), []);

  const openSecondModal = useCallback(() => setIsOpenSecond(true), []);
  const closeSecondModal = useCallback(() => setIsOpenSecond(false), []);
  const toggleSecondModal = useCallback(() => setIsOpenSecond((prev) => !prev), []);

  const openThirdModal = useCallback(() => setIsOpenThird(true), []);
  const closeThirdModal = useCallback(() => setIsOpenThird(false), []);
  const toggleThirdModal = useCallback(() => setIsOpenThird((prev) => !prev), []);

  return { 
    isOpen, openModal, closeModal, toggleModal,
    isOpenSecond, openSecondModal, closeSecondModal, toggleSecondModal,
    isOpenThird, openThirdModal, closeThirdModal, toggleThirdModal
    };
};
