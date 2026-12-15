import PetDetailsForm from "../PetDetail/PetDetailsForm"
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import type { pet } from "../../types"
import noImage from "../../assets/noImage.png"
import { useNavigate } from "react-router-dom"
import { modalState, confirmModalState } from "../../app/store"
import { useRecoilState } from "recoil"
import { useEffect, useState } from 'react';
import handleError from '../../utils/HandleErrors';
import { notifySuccess } from '../Toaster/Toaster';
import { axiosWithToken } from '../../utils/axiosInstances';
import { Button, Spinner } from 'react-bootstrap';
import ConfirmModal from '../Modal/ConfirmModal';
import ConfirmPetProfileShare from '../ConfirmPetProfileShare/ConfirmPetProfileShare';
const SERVER_URL = import.meta.env.VITE_REACT_APP_SERVER_URL;

interface PetDetailProps {
    deceased?: boolean
    petId: string
    updateList: () => void;
}

const PetDetailCard: React.FC<PetDetailProps> = ({ petId, updateList, deceased = false }) => {
    const [loading, setLoading] = useState<boolean>(false)
    const [fetching, setFetching] = useState<boolean>(true)
    const [show, setShow] = useRecoilState(modalState)
    const [showConfirm, setShowConfirm] = useRecoilState(confirmModalState)
    const [action, setAction] = useState<"delete" | "deceased" | "restore" | null>(null)
    const restoring = action === "restore"
    const deleting = action === "delete"

    const [pet, setPet] = useState<pet>({
        id: "",
        publicId: "",
        name: "",
        race: "",
        gender: "",
        species: "",
        weight: 0,
        born: "",
        photo: "",
        ownerName: "",
        ownerPhone: "",
        thumbnail: ""
    })

    const navigate = useNavigate()
    const getPet = async () => {
        setFetching(true)
        try {
            const res = await axiosWithToken.get(`${SERVER_URL}/api/v1/pets/getPetById?petId=${petId}&deceased=${deceased}`)
            if (res.data) {
                setPet(res.data)
            }
        } catch (error) {
            handleError(error)
        } finally {
            setFetching(false)
        }
    }

    const handleDelete = () => {
        setAction("delete")
    }

    const handleShare = () => {
        setShowConfirm(true)
    }

    const confirmAction = async () => {
        if (!action || loading) return
        setLoading(true)
        try {
            const res = deleting
                ? await axiosWithToken.delete(`${SERVER_URL}/api/v1/pets/delete?petId=${pet.id}`)
                : await axiosWithToken.post(`${SERVER_URL}/api/v1/pets/${pet.id}/${action}`)
            notifySuccess(res.data)
            setShow(false)
            updateList()
        } catch (error) {
            handleError(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getPet()
    }, [petId, deceased])

    return (
        !action ? fetching ? <Spinner /> : !pet.id ? <span>No se pudo cargar la mascota.</span> :
            <>
                <PetDetailsForm
                    pet={pet}
                    deceased={deceased}
                    onSaved={() => {
                        setShow(false)
                        updateList()
                    }}
                    renderHeader={(handleEdit) => (
                        <Row>
                            <Col lg={6}>
                                <img
                                    role={deceased ? undefined : "button"}
                                    onClick={deceased ? undefined : () => { navigate(`/pets/detail/${pet.id}`); setShow(false) }}
                                    className="w-100 custom-detail-img"
                                    src={pet.photo ? `data:image/jpeg;base64,${pet.photo}` : noImage}
                                    alt={pet.name}
                                />
                            </Col>
                            <Col>
                                <div className="d-flex justify-content-end">
                                    {deceased ? (
                                        <svg onClick={() => setAction("restore")} aria-label="Restaurar" role="button" width="25" height="25" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full cursor-pointer me-3" transform="rotate(0 0 0)"><title>Restaurar</title><path d="M3.13644 9.54175C3.02923 9.94185 3.26667 10.3531 3.66676 10.4603C4.06687 10.5675 4.47812 10.3301 4.58533 9.92998C5.04109 8.22904 6.04538 6.72602 7.44243 5.65403C8.83948 4.58203 10.5512 4.00098 12.3122 4.00098C14.0731 4.00098 15.7848 4.58203 17.1819 5.65403C18.3999 6.58866 19.3194 7.85095 19.8371 9.28639L18.162 8.34314C17.801 8.1399 17.3437 8.26774 17.1405 8.62867C16.9372 8.98959 17.0651 9.44694 17.426 9.65017L20.5067 11.3849C20.68 11.4825 20.885 11.5072 21.0766 11.4537C21.2682 11.4001 21.4306 11.2727 21.5282 11.0993L23.2629 8.01828C23.4661 7.65734 23.3382 7.2 22.9773 6.99679C22.6163 6.79358 22.159 6.92145 21.9558 7.28239L21.195 8.63372C20.5715 6.98861 19.5007 5.54258 18.095 4.464C16.436 3.19099 14.4033 2.50098 12.3122 2.50098C10.221 2.50098 8.1883 3.19099 6.52928 4.464C4.87027 5.737 3.67766 7.52186 3.13644 9.54175Z" fill="#632f6b" /><path d="M21.4906 14.4582C21.5978 14.0581 21.3604 13.6469 20.9603 13.5397C20.5602 13.4325 20.1489 13.6699 20.0417 14.07C19.5859 15.7709 18.5816 17.274 17.1846 18.346C15.7875 19.418 14.0758 19.999 12.3149 19.999C10.5539 19.999 8.84219 19.418 7.44514 18.346C6.2292 17.4129 5.31079 16.1534 4.79261 14.721L6.45529 15.6573C6.81622 15.8605 7.27356 15.7327 7.47679 15.3718C7.68003 15.0108 7.55219 14.5535 7.19127 14.3502L4.11056 12.6155C3.93723 12.5179 3.73222 12.4932 3.54065 12.5467C3.34907 12.6003 3.18662 12.7278 3.08903 12.9011L1.3544 15.9821C1.15119 16.3431 1.27906 16.8004 1.64 17.0036C2.00094 17.2068 2.45828 17.079 2.66149 16.718L3.42822 15.3562C4.05115 17.0054 5.12348 18.4552 6.532 19.536C8.19102 20.809 10.2237 21.499 12.3149 21.499C14.406 21.499 16.4387 20.809 18.0977 19.536C19.7568 18.263 20.9494 16.4781 21.4906 14.4582Z" fill="#632f6b" /></svg>
                                    ) : (
                                        <>
                                            <svg onClick={handleShare} role="button" width="25" height="25" viewBox="0 0 25 25" style={{ color: "#632f6b" }} fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0 0 0)"><path fillRule="evenodd" clipRule="evenodd" d="M14.2755 2.28563C14.5558 2.16954 14.8783 2.23371 15.0928 2.44821L22.0929 9.44821C22.2335 9.58886 22.3125 9.77963 22.3125 9.97854C22.3125 10.1775 22.2335 10.3682 22.0929 10.5089L15.0928 17.5089C14.8783 17.7234 14.5558 17.7875 14.2755 17.6715C13.9952 17.5554 13.8125 17.2819 13.8125 16.9785V13.1805C8.99081 13.5129 5.04239 17.0253 4.05219 21.636C3.97796 21.9817 3.67244 22.2285 3.31891 22.2285C2.96538 22.2285 2.65986 21.9817 2.58563 21.636C2.4066 20.8024 2.3125 19.9379 2.3125 19.0523C2.3125 12.5386 7.39629 7.21238 13.8125 6.82486V2.97854C13.8125 2.67519 13.9952 2.40171 14.2755 2.28563ZM15.3125 4.7892V7.55227C15.3125 7.96649 14.9767 8.30227 14.5625 8.30227C9.00767 8.30227 4.43687 12.5155 3.87136 17.9206C5.96857 14.1816 9.96993 11.6548 14.5625 11.6548C14.9767 11.6548 15.3125 11.9906 15.3125 12.4048V15.1679L20.5019 9.97854L15.3125 4.7892Z" fill="#632f6b" /></svg>
                                            <svg onClick={handleEdit} role="button" width="25" height="25" viewBox="0 0 512 512" style={{ color: "#632f6b" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full cursor-pointer mx-3"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 1024 1024" fill="#D040EE" x="0" y="0" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#D040EE"><path fill="currentColor" d="M257.7 752c2 0 4-.2 6-.5L431.9 722c2-.4 3.9-1.3 5.3-2.8l423.9-423.9a9.96 9.96 0 0 0 0-14.1L694.9 114.9c-1.9-1.9-4.4-2.9-7.1-2.9s-5.2 1-7.1 2.9L256.8 538.8c-1.5 1.5-2.4 3.3-2.8 5.3l-29.5 168.2a33.5 33.5 0 0 0 9.4 29.8c6.6 6.4 14.9 9.9 23.8 9.9zm67.4-174.4L687.8 215l73.3 73.3l-362.7 362.6l-88.9 15.7l15.6-89zM880 836H144c-17.7 0-32 14.3-32 32v36c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-36c0-17.7-14.3-32-32-32z" /></g></svg></svg>
                                            <svg onClick={() => setAction("deceased")} role="button" width="25" height="25"
                                                viewBox="0 0 24 24" style={{ color: "#632f6b" }} className="h-full w-full cursor-pointer me-3"
                                                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                                                aria-label="Registrar fallecimiento" tabIndex={0}
                                                onKeyDown={(event) => {
                                                    if (event.key === "Enter" || event.key === " ") {
                                                        event.preventDefault()
                                                        setAction("deceased")
                                                    }
                                                }}>
                                                <title>Registrar fallecimiento</title>
                                                <path d="M12 2c0 2-2.5 3-2.5 5a2.5 2.5 0 0 0 5 0C14.5 5 13.5 3.5 12 2Z" />
                                                <path d="M12 9.5V12M8 21v-9h8v9M5 21h14M8 15h2v2a1 1 0 0 0 2 0v-2h4" />
                                            </svg>
                                        </>
                                    )}
                                    <svg onClick={handleDelete} aria-label="Eliminar definitivamente" role="button" width="25" height="25" viewBox="0 0 512 512" style={{ color: "#632f6b" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 24 24" fill="#632f6b" x="0" y="0" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#632f6b"><path fill="currentColor" d="M14.12 10.47L12 12.59l-2.13-2.12l-1.41 1.41L10.59 14l-2.12 2.12l1.41 1.41L12 15.41l2.12 2.12l1.41-1.41L13.41 14l2.12-2.12zM15.5 4l-1-1h-5l-1 1H5v2h14V4zM6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM8 9h8v10H8V9z" /></g></svg></svg>
                                </div>
                            </Col>
                        </Row>
                    )}
                />
                {showConfirm && <ConfirmModal>
                    <ConfirmPetProfileShare publicId={pet.publicId} petName={pet.name} phoneNumber={pet.ownerPhone}></ConfirmPetProfileShare>
                </ConfirmModal>}
            </> :
            <div className="d-flex flex-column align-items-center">
                <span className="text-center">
                    {restoring
                        ? `¿Está seguro de que quiere restaurar a "${pet.name}"?`
                        : deleting
                            ? `¿Está seguro de que quiere eliminar definitivamente a "${pet.name}" y borrar su historia clínica y plan sanitario?`
                            : `¿Está seguro de que quiere registrar el fallecimiento de "${pet.name}"?`}
                </span>
                <div className="mt-3 d-flex align-items-center justify-content-center gap-4 w-100">
                    <div className="w-25 d-flex align-items-center justify-content-center">
                        {loading ? <Spinner /> : <Button variant={restoring ? "primary" : "danger"} onClick={confirmAction}>Sí</Button>}
                    </div>
                    <div className="w-25 d-flex align-items-center justify-content-center">
                        <Button variant={restoring ? "danger" : "primary"} disabled={loading} onClick={() => setAction(null)}>No</Button>
                    </div>
                </div>
            </div>
    )
}

export default PetDetailCard
