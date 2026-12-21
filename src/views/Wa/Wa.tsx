import { Fragment, useEffect, useState } from "react"
import { Button, Spinner } from "react-bootstrap"
import io from "socket.io-client";
import { notifyError, notifySuccess } from "../../components/Toaster/Toaster";
import Table from 'react-bootstrap/Table';
import { message } from "../../types";
import FullCalendar from '@fullcalendar/react'
import listPlugin from '@fullcalendar/list';
import bootstrap5Plugin from '@fullcalendar/bootstrap5';
import 'bootstrap-icons/font/bootstrap-icons.css'
import { axiosWithToken } from "../../utils/axiosInstances";
import handleError from "../../utils/HandleErrors";
const SERVER_URL = import.meta.env.VITE_REACT_APP_SERVER_URL;
const WASERVER_URL = import.meta.env.VITE_REACT_APP_WASERVER_URL;

const Wa = () => {

    const [qrCode, setQrCode] = useState("")
    const [loading, setLoading] = useState<boolean>(true)
    const [loadingMessages, setLoadingMessages] = useState<boolean>(true)
    const [loadingQr, setLoadingQr] = useState<boolean>(true)
    const [ready, setReady] = useState<boolean>(false)
    const [server, setServer] = useState<boolean>(false)
    const [messages, setMessages] = useState<message[]>([])
    const [sending, setSending] = useState<boolean>(false)

    const getMessages = async (day: string) => {
        try {
            const res = await axiosWithToken.get(`${SERVER_URL}/api/v1/messages/getMessages?date=${day}`)
            if (res && res.data) {
                setMessages(res.data)
            }
            setLoadingMessages(false)
        } catch (error: any) {
            handleError(error)
        }
    }

    useEffect(() => {
        try {
            const socket = io(WASERVER_URL);

            socket.on('connect_error', (error) => {
                setServer(false);
                setReady(false)
                setQrCode("")
                notifyError("Error al conectarse al servidor");
            });

            socket.on('serverReady', () => {
                try {
                    setServer(true);
                } catch (error) {
                    setServer(false)
                }
            });

            socket.on('ready', (message: string) => {
                setReady(true);
                setLoading(false)
                setLoadingQr(false)
                notifySuccess(message)
            });

            socket.on('logedOut', (message: string) => {
                setReady(false);
                notifySuccess(message)
            });

            socket.on('qr', (dataURL) => {
                setQrCode(dataURL);
                setLoadingQr(false)
            });
            return () => {
                socket.disconnect();
            };
        } catch (error: any) {
            setServer(false)
            handleError(error)
        }
    }, []);

    const handleDateChange = (dateInfo: any) => {
        getMessages(dateInfo.start.toISOString())
    }

    const handleForce = async () => {
        setSending(true)
        try {
            const res = await axiosWithToken.post(`${SERVER_URL}/api/v1/messages/force`)
            if (res && res.data) {
                notifySuccess(res.data)
                let tzoffset = (new Date()).getTimezoneOffset() * 60000
                getMessages((new Date(Date.now() - tzoffset)).toISOString())
            }
        } catch (error: any) {
            handleError(error)
        } finally {
            setSending(false)
        }
    }

    const handleForceReminders = async () => {
        setSending(true)
        try {
            const res = await axiosWithToken.post(`${SERVER_URL}/api/v1/messages/forceReminders`)
            if (res && res.data) {
                notifySuccess(res.data)
                let tzoffset = (new Date()).getTimezoneOffset() * 60000
                getMessages((new Date(Date.now() - tzoffset)).toISOString())
            }
        } catch (error: any) {
            handleError(error)
        } finally {
            setSending(false)
        }
    }

    return (
        <div className='container flex-grow-1 p-lg-3 p-sm-0 rounded custom m-2 overflow-auto'>
            <div className="d-flex justify-content-around gap-4">
                <div className="d-flex align-items-center">
                    <h6 className="m-auto">Estado del servidor: </h6>
                    {server ?
                        <svg width="50" height="50" viewBox="0 0 512 512" style={{ color: "#7CC504" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 16 16" fill="#7CC504" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#7CC504"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m2.75 8.75l3.5 3.5l7-7.5" /></g></svg></svg> :
                        <svg width="50" height="50" viewBox="0 0 512 512" style={{ color: "#E8403E" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 24 24" fill="#E8403E" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#E8403E"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M17 17L7 7m10 0L7 17" /></g></svg></svg>
                    }
                </div>
                <div className="d-flex align-items-center">
                    <h6 className="m-auto">Estado de whatsapp: </h6>
                    {ready ?
                        <svg width="50" height="50" viewBox="0 0 512 512" style={{ color: "#7CC504" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 16 16" fill="#7CC504" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#7CC504"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m2.75 8.75l3.5 3.5l7-7.5" /></g></svg></svg> :
                        <svg width="50" height="50" viewBox="0 0 512 512" style={{ color: "#E8403E" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 24 24" fill="#E8403E" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#E8403E"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M17 17L7 7m10 0L7 17" /></g></svg></svg>
                    }
                </div>
            </div>
            {loadingQr ? <Spinner /> : !ready && qrCode && <div className="mt-5">
                <h4>Escanee el codigo con su aplicación de whatsapp: </h4>
                <div><img src={qrCode} alt="QR Code" /></div>
            </div>}
            {ready && <div className='text-nowrap mt-3 overflow-auto'>
                <h4>Historial de WhatsApp </h4>
                <div className="d-flex flex-row gap-2 justify-content-center">
                    {sending ? <Spinner /> : <Button className="mr-2" onClick={handleForce}>Reintentar turnos fallidos de hoy</Button>}
                    {sending ? <Spinner /> : <Button onClick={handleForceReminders}>Reintentar recordatorios fallidos de hoy</Button>}
                </div>
                <small>El tilde indica que el servidor aceptó el envío. Si aparece ?, verificá el chat antes de reenviar. Los botones omiten esos casos.</small>
                <div className="custom-calendar mt-3">
                    <FullCalendar
                        plugins={[bootstrap5Plugin, listPlugin]}
                        initialView="listDay"
                        themeSystem='bootstrap5'
                        locale="esLocale"
                        buttonText={{ today: "hoy" }}
                        height={"0%"}
                        displayEventTime={false}
                        datesSet={(dateInfo) => handleDateChange(dateInfo)}
                    />
                </div>

                {loadingMessages ?
                    <Spinner className="mt-5" />
                    : <Table striped bordered hover size="sm">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Teléfono</th>
                                <th>Mascota</th>
                                <th>Motivo</th>
                                <th>Enviado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {messages.map((message, index) => {
                                const failed = !message.sent && Boolean(message.failureReason);
                                const uncertain = failed && /Estado incierto|timed out|pendiente de confirmación|HTTP 50[24]|Error enviando WhatsApp/i.test(message.failureReason || "");
                                const rowKey = `${message.clientName}-${message.clientPhone}-${message.petName}-${message.vaccineName}-${index}`;

                                return (
                                    <Fragment key={rowKey}>
                                        <tr className={uncertain ? "table-warning" : failed ? "table-danger" : undefined}>
                                            <td>{message.clientName}</td>
                                            <td>{message.clientPhone}</td>
                                            <td>{message.petName}</td>
                                            <td>{message.vaccineName}</td>
                                            <td>{uncertain ? <strong title="Entrega sin confirmar">?</strong> : message.sent ?
                                                <svg width="25" height="25" viewBox="0 0 512 512" style={{ color: "#7CC504" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 16 16" fill="#7CC504" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#7CC504"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m2.75 8.75l3.5 3.5l7-7.5" /></g></svg></svg> :
                                                <svg width="25" height="25" viewBox="0 0 512 512" style={{ color: "#E8403E" }} xmlns="http://www.w3.org/2000/svg" className="h-full w-full"><rect width="512" height="512" x="0" y="0" rx="30" fill="transparent" stroke="transparent" strokeWidth="0" strokeOpacity="100%" paintOrder="stroke"></rect><svg width="512px" height="512px" viewBox="0 0 24 24" fill="#E8403E" x="0" y="0" role="img" style={{ display: "inline-block;vertical-align:middle" }} xmlns="http://www.w3.org/2000/svg"><g fill="#E8403E"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M17 17L7 7m10 0L7 17" /></g></svg></svg>
                                            }</td>
                                        </tr>
                                        {failed && <tr className={uncertain ? "table-warning" : "table-danger"}>
                                            <td colSpan={5} className="text-start">
                                                <strong>{uncertain ? "Entrega sin confirmar" : "Motivo del fallo"}</strong> {message.failureReason}
                                            </td>
                                        </tr>}
                                    </Fragment>
                                )
                            })}
                        </tbody>
                    </Table>}
            </div>}
        </div>
    )
}

export default Wa
