import NeuteredSelect from "./NeuteredSelect"
import { petAge } from "./petAge"
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import type { createPetformValues, pet } from "../../types"
import { useRef, useState } from 'react';
import { useFormik } from 'formik';
import handleError from '../../utils/HandleErrors';
import { notifySuccess } from '../Toaster/Toaster';
import { axiosWithToken } from '../../utils/axiosInstances';
import { Button, Spinner } from 'react-bootstrap';
const SERVER_URL = import.meta.env.VITE_REACT_APP_SERVER_URL;

interface PetDetailsFormProps {
    deceased?: boolean
    pet: pet
    onSaved: () => void
    renderHeader?: (startEditing: () => void) => React.ReactNode
}

export default function PetDetailsForm({ pet, onSaved, renderHeader, deceased = false }: PetDetailsFormProps) {
    const [loading, setLoading] = useState<boolean>(false)
    const [edit, setEdit] = useState<boolean>(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const [image, setImage] = useState<File | null>(null);

    const handleEdit = () => {
        setEdit(true)
    }

    const validate = (values: createPetformValues): createPetformValues => {
        const errors: any = {};

        if (!values.name.trim()) {
            errors.name = 'Ingrese el nombre';
        }
        return errors;
    };

    const formik = useFormik({
        initialValues: {
            name: pet.name,
            race: pet.race,
            species: pet.species,
            gender: pet.gender,
            neutered: pet.neutered?.toString() ?? "",
            weight: pet.weight,
            born: pet.born?.slice(0, 10) ?? ""
        },
        enableReinitialize: true,
        validate,
        onSubmit: async values => {
            if (deceased || !edit || loading) return
            setLoading(true)
            const [year, month, day] = values.born.split('-').map(Number);
            const editPet = {
                id: pet.id,
                name: values.name,
                race: values.race,
                species: values.species,
                gender: values.gender,
                neutered: values.neutered === "" ? null : values.neutered === "true",
                weight: values.weight,
                born: values.born ? new Date(year, month - 1, day) : null
            }
            const formData = new FormData();
            if (image) formData.append('file', image);
            formData.append('pet', JSON.stringify(editPet));

            try {
                const res = await axiosWithToken.post(`${SERVER_URL}/api/v1/pets/edit`, formData)
                notifySuccess(res.data)
                setLoading(false)
                setEdit(false)
                setImage(null)
                onSaved()
            } catch (error: any) {
                handleError(error)
                setLoading(false)
            }
        },
    });

    const resetForm = () => {
        formik.resetForm();
        setImage(null)
        if (inputRef.current) {
            inputRef.current.value = ''
        }
        setEdit(false)
    }

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setImage(event.target.files[0]);
        }
    };

    return (
        <Form noValidate onSubmit={formik.handleSubmit}>
            {renderHeader ? renderHeader(handleEdit) : !edit && (
                <div className="d-flex justify-content-end mb-2">
                    <Button type="button" onClick={handleEdit}>Editar</Button>
                </div>
            )}
            <Row className="mb-2">
                <Form.Group as={Col}>
                    <Form.Label>Dueño</Form.Label>
                    <Form.Control type="text"
                        value={pet.ownerName}
                        disabled
                    />
                </Form.Group>
            </Row>
            <Row className="mb-2">
                <Form.Group as={Col}>
                    <Form.Label>Teléfono</Form.Label>
                    <Form.Control type="text"
                        value={pet.ownerPhone}
                        disabled
                    />
                </Form.Group>
            </Row>
            <Row className="mb-2">
                <Form.Group as={Col}>
                    <Form.Label>Nombre</Form.Label>
                    <Form.Control type="text"
                        id="name"
                        name="name"
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={!!(formik.touched.name && formik.errors.name)}
                        disabled={!edit}
                    />
                    <Form.Control.Feedback type="invalid">{formik.errors.name}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group as={Col}>
                    <Form.Label>Raza</Form.Label>
                    <Form.Control type="text" placeholder="Raza"
                        id="race"
                        name="race"
                        value={formik.values.race}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        disabled={!edit}
                    />
                </Form.Group>
            </Row>
            <Row>
                <Form.Group as={Col} xs={12} md={6}>
                    <Form.Label>Especie</Form.Label>
                    <Form.Select
                        id="species"
                        name="species"
                        value={formik.values.species}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        disabled={!edit}
                    >
                        <option value="">Seleccionar...</option>
                        <option value="Canino">Canino</option>
                        <option value="Felino">Felino</option>
                    </Form.Select>
                </Form.Group>
                <Form.Group as={Col} xs={12} md={6}>
                    <Form.Label>Género</Form.Label>
                    <Form.Select
                        id="gender"
                        name="gender"
                        value={formik.values.gender}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        disabled={!edit}
                    >
                        <option value="">Seleccionar...</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Masculino">Masculino</option>
                    </Form.Select>
                </Form.Group>
                <NeuteredSelect value={formik.values.neutered} onChange={formik.handleChange} disabled={!edit} />
            </Row>
            <Row className="mb-2">
                <Form.Group as={Col}>
                    <Form.Label>Peso (kg)</Form.Label>
                    <Form.Control type="number"
                        id="weight"
                        name="weight"
                        value={formik.values.weight}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        disabled={!edit}
                    />
                </Form.Group>
                {edit ?
                    <Form.Group as={Col} xs={12} md={6}>
                        <Form.Label>Fecha de Nacimiento</Form.Label>
                        <Form.Control type="date"
                            id="born"
                            name="born"
                            value={formik.values.born}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                    </Form.Group> :
                    <Form.Group as={Col}>
                        <Form.Label>{deceased ? "Fecha de nacimiento" : "Edad"}</Form.Label>
                        <Form.Control type="text"
                            value={deceased ? (formik.values.born || "Sin informar") : petAge(pet.born)}
                            disabled={!edit}
                        />
                    </Form.Group>}
            </Row>

            {edit && <Row>
                <Form.Group className="mb-3 m-auto" as={Col} xs={12} md={6}>
                    <Form.Label>Imagen</Form.Label>
                    <Form.Control type="file"
                        id="image"
                        name="image"
                        onChange={handleImageChange}
                        accept="image/*"
                        ref={inputRef}
                        disabled={!edit}
                    />
                </Form.Group>
            </Row>}
            {edit && (
                <div className="d-flex justify-content-center gap-3 mt-3">
                    <Button type="button" variant="danger" onClick={resetForm} disabled={loading}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? <Spinner size="sm" /> : "Guardar"}
                    </Button>
                </div>
            )}
        </Form>
    )
}
