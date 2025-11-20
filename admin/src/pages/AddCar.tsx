import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { useEffect, useState } from "react";
import { useModal } from "../hooks/useModal";
import { Modal } from "../components/ui/modal";
import Input from "../components/form/input/InputField";
import Label from "../components/form/Label";
import ReactCalendar from "../components/common/ReactCalendar";
import Button from "../components/ui/button/Button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { PulseLoader } from "react-spinners";



export default function AddCar() {

  const queryClient = useQueryClient()

  type Car = {
    name: string;
    city: string;
    type: string;
    price: number;
    seats: number;
    fuel: string;
    automatic: boolean;
    luxus: boolean;
    images: string[];
    unavailable: { start: string; end: string; allday: boolean }[]  
  };

 type InputError = {
    carNameError: boolean,
    carNameErrorMessage: string,
    carPriceError: boolean,
    carPriceErrorMessage: string,
    carImagesError: boolean,
    carImagesErrorMessage: string
 }

 type AddCarResult = {
    errorMessage: string;
    successMessage: string; 
    spinner: boolean;
  }

  const { isOpen, openModal, closeModal} = useModal();
  const [images,setImages] = useState<File[]>([]);
  const [inputErrors, setInputErrors] = useState<InputError>({
    carNameError: false,
    carNameErrorMessage: "",  
    carPriceError: false,
    carPriceErrorMessage: "",
    carImagesError: false,
    carImagesErrorMessage: ""
  });

  const [addCarResultMessage, setAddCarResultMessage] = useState<AddCarResult>({
      errorMessage: "",
      successMessage: "",
      spinner: false,
    });

  
  const [newCar, setNewCar] = useState<Car>({
    name: "",
    city: "Vienna",
    type: "car",
    price: 80 ,
    seats: 5,
    fuel: "diesel",
    automatic: false,
    luxus: false,
    images: [],
    unavailable: []
  } );



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const allImages = images.length + filesArray.length;
      if (allImages > 6) {
        alert("You can upload a maximum of 6 images.");
        return;
      }
      setImages((prevImages) => [...prevImages, ...filesArray]);
      e.target.value = ""; // Reset the input value to allow re-uploading the same file
    }
  };

  const deleteImage = (imageName: string) => {
    setImages((prevImages) => prevImages.filter((image) => image.name !== imageName));
  };

  const handleInputsErrors = () => {
      const regex = /^(?!\d+$)[A-Za-z\d\s]{4,16}$/
     
  if (!regex.test(newCar.name) && newCar.name.length > 0) {
    setInputErrors(prev => ({...prev, carNameError: true, carNameErrorMessage: "Car name should be 4-16 characters and shouldn't include any special character!"}))
  } else {
    setInputErrors(prev => ({...prev, carNameError: false, carNameErrorMessage: ""}))
  }
  if((newCar.price < 70 || newCar.price >700)) {
    setInputErrors(prev => ({...prev, carPriceError: true, carPriceErrorMessage: "Price should be between 70 and 700!"}))
  } else {
    setInputErrors(prev => ({...prev, carPriceError: false, carPriceErrorMessage: ""}))
  }
}
    
  useEffect(() => {
    handleInputsErrors();
  }, [newCar.name, newCar.price]);


  const addCarMutation = useMutation({
    mutationFn: (toDo:FormData) => {
      return axios.post(`${import.meta.env.VITE_API_URL}/api/cars/add-car`,
          toDo)
      },
      onMutate: () => {
        setAddCarResultMessage({ errorMessage: "", successMessage: "", spinner: true });
      },
      onSuccess: () => {
      setTimeout(() => {
        setAddCarResultMessage({ errorMessage: "", successMessage: "Car updated succesfully!", spinner: false });
      }, 3000);
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['cars'] }); //update all cars
        setAddCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
      }, 7000);
      setNewCar({
        name: "",
        city: "Vienna",  
        type: "car",
        price: 80 ,
        seats: 5,
        fuel: "diesel",
        automatic: false,
        luxus: false,
        images: [],
        unavailable: [] 
    })
      setImages([]);
    },
      onError: (error) => {
    
      setAddCarResultMessage({ errorMessage: "Error updating car", successMessage: "", spinner: false });
      setTimeout(() => {
        setAddCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
      }, 5000);
      console.error('Update failed:', error);
    }
    })


  const handleAddCar = async () => {

    const eventsFromStorage = JSON.parse(localStorage.getItem("allEvents") || "[]");
    newCar.unavailable = eventsFromStorage;

    const formData = new FormData();
    formData.append("name", newCar.name);
    formData.append("city", newCar.city);
    formData.append("type", newCar.type);
    formData.append("price", newCar.price.toString());
    formData.append("seats", newCar.seats.toString());
    formData.append("fuel", newCar.fuel);
    formData.append("automatic", newCar.automatic.toString());
    formData.append("luxus", newCar.luxus.toString());
    formData.append("unavailable", JSON.stringify(newCar.unavailable));
    
  for (let i = 0; i < images.length; i++) {
          formData.append('uploadedFile', images[i]);
        }
  
    addCarMutation.mutate(formData)
  }

  return (
    <>
      <PageMeta
        title="React.js AddCar | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js AddCar page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Add Car" />
      <div className="rounded-2xl  bg-white md:p-5 p-2 -800 dark:bg-white/[0.03] lg:p-6">
        
        
          <div className="grid grid-cols-4 sm:grid-cols-4  mx-4 gap-x-8 gap-y-10">

            <div className="col-span-4 xsm:col-span-2">
              <Label>Car Name</Label>
              <Input type="text" 
                value={newCar.name} placeholder="Car Name" 
                onChange={ (e) => {
                setNewCar(prev => ({...prev, name: e.target.value}))
                }}
               className="py-2 "/>
                {inputErrors.carNameError && <p className="text-red-500 text-sm mt-1">{inputErrors.carNameErrorMessage}</p>}
            </div>

            <div className="col-span-2 xsm:col-span-2 xsm:justify-self-center">
              <label htmlFor="number-input" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                Price
              </label>
              <input type="number" min={70} max={700} value={newCar.price || ""}
              onChange={ (e) => {
                setNewCar(prev => ({...prev, price: Number(e.target.value)}))
              }}
              //onChange={(e) => setEditingCar(prev => prev? {...prev, price: Number(e.target.value)} : prev)}
              id="number-input" aria-describedby="helper-text-explanation" className="max-w-fit h-9 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" 
                required />
                {inputErrors.carPriceError && <p className="text-red-500 text-sm mt-1">{inputErrors.carPriceErrorMessage}</p>}
              
            </div>

            <div className=" col-span-2 md:col-span-1">
              <label htmlFor="types" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Type</label>                     
              <select id="types" value={newCar.type} 
              onChange={ (e) => {
                setNewCar(prev => ({...prev, type: e.target.value}))
              }}
              className="block max-w-fit p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                <option value="car">car</option>
                <option value="truck">truck</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1 ">
              <label htmlFor="cities" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">City</label>                     
              <select id="cities" value={newCar.city}
              onChange={ (e) => {
                setNewCar(prev => ({...prev, city: e.target.value}))
              }}
              className="block max-w-fit p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                <option value="Vienna">Vienna</option>
                <option value="Linz">Linz</option>
                <option value="Krems">Krems</option>
                <option value="Villach">Villach</option>
                <option value="Graz">Graz</option>
                <option value="Gerasdorf">Gerasdorf</option>  
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <label htmlFor="fuel" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Fuel type</label>                     
              <select id="fuel" value={newCar.fuel}
              onChange={ (e) => {
                setNewCar(prev => ({...prev, fuel: e.target.value}))
              }}  
              
              className="block max-w-fit p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                <option value="diesel">diesel</option>
                <option value="petrol">petrol</option>
                <option value="electric">electric</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <label htmlFor="seats" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Seats number</label>                     
              <select id="seats" value={newCar.seats}
              onChange={ (e) => {
                setNewCar(prev => ({...prev, seats: Number(e.target.value)}))
                }}
                className="block max-w-fit p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                <option value={5}>5</option>
                <option value={4}>4</option>
                <option value={3}>3</option>
                <option value={2}>2</option> 
              </select>
            </div>

           

            <div className="col-span-2">
              <ul className="items-center w-full text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg sm:flex dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <li className="w-full border-b border-gray-200 sm:border-b-0 sm:border-r dark:border-gray-600">
                  <div className="flex items-center ps-3 pe-3">
                    <input id="automatic-checkbox-list" value={newCar.automatic? "true" : "false"}
                    checked={newCar.automatic}
                    onChange={(e) => setNewCar(prev => ({...prev, automatic: e.target.checked}))    }
                    type="checkbox" className="w-6 h-6 text-blue-600 bg-gray-100 border-gray-300 rounded-sm dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 dark:bg-gray-600 dark:border-gray-500"/>
                    <label htmlFor="automatic-checkbox-list" className="w-full py-3 ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Automatic</label>
                  </div>
                </li>
                <li className="w-full border-b border-gray-200 sm:border-b-0 sm:border-r dark:border-gray-600">
                  <div className="flex items-center ps-3">
                    <input id="luxus-checkbox-list" value={newCar.luxus? "true" : "false"}
                    checked={newCar.luxus}
                    onChange={(e) => setNewCar(prev => ({...prev, luxus: e.target.checked}))    }
                    //checked={editingCar?.luxus}
                    //onChange={(e) => setEditingCar(prev => prev? {...prev, luxus: e.target.checked} : prev)}
                    type="checkbox" className="w-6 h-6 text-blue-600 bg-gray-100 border-gray-300 rounded-sm  dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 dark:bg-gray-600 dark:border-gray-500"/>
                    <label htmlFor="luxus-checkbox-list" className="w-full py-3 ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Luxus</label>
                  </div>
                </li>
              </ul>
            </div>

            <div className="col-span-2 md:justify-self-center">
              <button
              onClick={openModal}
              type="button" 
              className=" flex items-center gap-2 text-sm text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700">
                Calendar
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                <path d="M12.75 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM8.25 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM9.75 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM10.5 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM12.75 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM14.25 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" />
                <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <p className="col-span-4 font-medium text-l mb-0">Images</p>

            <div className="col-span-4 grid grid-cols-1 xsm:grid-cols-4 gap-y-4 gap-x-4 justify-items-center">
              {images.length <= 5 && (
              <div className="col-span-4 xsm:col-span-2 flex items-center justify-center w-full xsm:w-38 sm:w-48">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center h-38 p-2 w-full  border-2 border-gray-300 border-solid rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                  <div className="flex flex-col items-center justify-center pt-2 pb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    <p className="mb-2  text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">
                      Add image</span></p> 
                  </div>
                  <input id="dropzone-file" multiple
                    onChange={(e)=>handleFileChange(e)}
                    type="file" className="hidden" 
                  />
                </label>
              </div> 
              )}

              {images.map((image, index) => (
              <div 
                className="col-span-4 xsm:col-span-2 md:col-span-1 relative xsm:w-48 sm:w-60 max-w-fit p-4 border-solid border border-[#d3d3d3] rounded-[1vw]"
                key={index}
              >
                <button 
                  className="absolute top-2 right-2"
                  onClick={() => deleteImage(image.name)}
                > 
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
                  </svg>
                </button>
                <img
                  key={index}
                  src= {URL.createObjectURL(image)} 
                  
                  alt={`Car ${index}`}
                  className="w-[190px] h-[120px] object-contain"
                />
              </div>
              ))}
            </div>

            <div className="col-span-4 xsm:col-span-1  ">
              <Button size="sm" 
              className="mb-2"
                type="button"
                onClick={handleAddCar}
                disabled= {newCar.name.length < 3 || images.length === 0 || inputErrors.carNameError || inputErrors.carPriceError ? true : false}
              >
                Save Changes
              </Button>
            </div>

            {addCarResultMessage.spinner && (
            
              <div className="col-span-4 xsm:col-span-3 flex items-center -mt-8 xsm:mt-0">
                    <PulseLoader
                      color="#065ade"
                      size={13}
                      margin={8}
                      speedMultiplier={1}
                    />
                    <p className="md:text-xl text-lg text-[#065ade] text-500 dark:text-gray-400 ml-2">
                      Creating car...
                    </p>    
                  </div>
            )
            }

            {addCarResultMessage.successMessage && (
           
              <div className="col-span-4 xsm:col-span-3 flex items-center -mt-8 xsm:mt-0">
                    <p className="md:text-xl text-lg text-[#065ade] text-700 dark:text-gray-400 ml-2">
                      Car created
                    </p>    
                  </div>
            )}

            {addCarResultMessage.errorMessage && (
            
              <div className="col-span-4 xsm:col-span-3 flex items-center -mt-8 xsm:mt-0">
                    <p className="md:text-xl text-lg text-red-500 text-500 dark:text-gray-400 ml-2">
                      Error creating car
                    </p>    
                  </div>
            )}


          </div>

          <Modal 
                    isOpen={isOpen} 
                    onClose={() => {
                    closeModal();
                    
                    }}
                    className="max-w-[700px] m-4 p-4">
                      <p className="flex w-full pt-8 pl-8 text-xl text-[#4607ff] font-semibold">CALENDAR</p>
          <p className="pl-8 pt-4">Click on date to add or delete events</p>
          <div className="grid grid-cols-2 sm:p-4 p-2 max-h-screen relative w-full max-w-[900px] overflow-y-auto rounded-3xl bg-white dark:bg-gray-900 ">
            <div className="col-span-2 sm:p-4 pt-4 border border-gray-200 rounded-2xl dark:border-gray-800 ">
                <ReactCalendar />
            </div>
          </div>

          </Modal>
          




        
      </div>
    </>
  );
}





