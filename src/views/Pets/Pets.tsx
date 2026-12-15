import React, { useState, useEffect } from 'react';
import PetDetailCard from '../../components/PetDetailCard/PetDetailCard';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card'
import Pagination from 'react-bootstrap/Pagination';
import Navbar from 'react-bootstrap/Navbar';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { pet } from '../../types';
import { axiosWithToken } from "../../utils/axiosInstances";
import Nav from 'react-bootstrap/Nav';
import { modalState } from "../../app/store"
import { useRecoilState } from "recoil"
import CustomModal from '../../components/Modal/CustomModal';
import noImage from '../../assets/noImage.png'
import Spinner from 'react-bootstrap/Spinner';
import handleError from '../../utils/HandleErrors';
const SERVER_URL = import.meta.env.VITE_REACT_APP_SERVER_URL;


const Pets = () => {
    const [tab, setTab] = useState("active")
    return (
        <div className="container flex-grow-1 p-lg-3 p-sm-0 rounded custom m-2 overflow-auto">
            <Nav variant="tabs" activeKey={tab} onSelect={key => key && setTab(key)}>
                <Nav.Item><Nav.Link eventKey="active">Mascotas</Nav.Link></Nav.Item>
                <Nav.Item><Nav.Link eventKey="deceased">Mascotas de baja</Nav.Link></Nav.Item>
            </Nav>
            <PetList key={tab} deceased={tab === "deceased"} />
        </div>
    )
}

const PetList = ({ deceased }: { deceased: boolean }) => {
    const [failed, setFailed] = useState(false)
    const [loading, setLoading] = useState(true)
    const [show, setShow] = useRecoilState(modalState)
    const [pets, setPets] = useState<pet[]>([])
    const [species, setSpecies] = useState("")
    const [searchName, setSearchName] = useState("")
    const [filters, setFilters] = useState({ name: "", species: "" })
    const [selectedPet, setSelectedPet] = useState<pet | null>(null)
    const [revision, setRevision] = useState(0)
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const pageSize = 12;

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    useEffect(() => {
        let current = true
        const fetchPets = async () => {
            setLoading(true)
            setFailed(false)
            const searching = Boolean(filters.name || filters.species)
            const endpoint = deceased ? "deceased" : searching ? "getPetsByName" : "getPets"
            const params = { page: currentPage, size: pageSize }
            try {
                const res = await axiosWithToken.get(`${SERVER_URL}/api/v1/pets/${endpoint}`, {
                    params: searching ? { ...params, ...filters } : params
                })
                if (!current) return
                const pages = Math.max(1, Math.ceil(res.data.totalCount / pageSize))
                setTotalPages(pages)
                setTotalCount(res.data.totalCount)
                setPets(res.data.data)
                if (currentPage > pages) setCurrentPage(pages)
            } catch (error) {
                if (current) {
                    setFailed(true)
                    setPets([])
                    setTotalCount(0)
                    setTotalPages(1)
                    handleError(error)
                }
            } finally {
                if (current) setLoading(false)
            }
        }
        fetchPets()
        return () => { current = false }
    }, [currentPage, filters, deceased, revision])

    const handleDetail = (selected: pet) => {
        setSelectedPet(selected)
        setShow(true)
    }

    const handleSearch = (event: React.FormEvent) => {
        event.preventDefault()
        setCurrentPage(1)
        setFilters({ name: searchName.trim(), species })
    }

    const handleResetSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchName(event.target.value)
        if (!event.target.value) {
            setSpecies("")
            setCurrentPage(1)
            setFilters({ name: "", species: "" })
        }
    }

    return (
        <>
            <Container>
                <Navbar className="justify-content-between">
                    <Form onSubmit={handleSearch}>
                        <Row>
                            <Col xs="4" lg="4">
                                <Form.Control
                                    type="text"
                                    placeholder="Nombre"
                                    className=" mr-sm-2"
                                    value={searchName}
                                    onChange={handleResetSearch}
                                />
                            </Col>
                            <Col xs="4" lg="4">
                                <Form.Group>
                                    <Form.Select
                                        id="species"
                                        name="species"
                                        value={species}
                                        onChange={event => setSpecies(event.target.value)}
                                    >
                                        <option value="">Especie</option>
                                        <option value="Canino">Canino</option>
                                        <option value="Felino">Felino</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col xs="auto" lg="4">
                                <Button type="submit">Buscar</Button>
                            </Col>
                        </Row>
                        <Row className='text-start'>
                            <p>{`Resultados: ${totalCount}`}</p>
                        </Row>
                    </Form>
                </Navbar>
            </Container>
            <Container>
                {failed && <p role="alert">No se pudo cargar el listado de mascotas.</p>}
                {!loading && !failed && pets.length === 0 && (
                    <p className="text-center text-muted">
                        {filters.name || filters.species ? "No se encontraron mascotas." :
                            deceased ? "No hay mascotas de baja." : "No hay mascotas activas."}
                    </p>
                )}
                {!loading ? <Row xs={2} md={3} lg={6} className="g-4">
                    {pets.map(pet => (
                        <Col key={pet.id}>
                            <Card className='' style={{ height: '100%' }} onClick={() => handleDetail(pet)}>
                                <Card.Img style={{ height: '150px', width: "auto", objectFit: "contain" }} className='rounded p-1' variant="top" src={pet.thumbnail ? `data:image/jpeg;base64,${pet.thumbnail}` : noImage} alt={pet.name} />
                                <Card.Body className='d-flex flex-column justify-content-end'>
                                    <Card.Title className=''>{pet.name}</Card.Title>
                                    <Card.Text>{pet.ownerName}</Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row> : <div className='mt-5'>
                    <Spinner />
                </div>}
                {totalPages > 1 && <div className='d-flex m-auto justify-content-center mt-5 w-50'>
                    <Pagination className='mt-5'>
                        <Pagination.First onClick={() => handlePageChange(1)} disabled={currentPage === 1} />
                        <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
                        {currentPage > 2 && <Pagination.Item
                            key={currentPage - 2}
                            onClick={() => handlePageChange(currentPage - 2)}
                        >
                            {currentPage - 2}
                        </Pagination.Item>}
                        {currentPage > 1 && <Pagination.Item
                            key={currentPage - 1}
                            onClick={() => handlePageChange(currentPage - 1)}
                        >
                            {currentPage - 1}
                        </Pagination.Item>}
                        <Pagination.Item
                            key={currentPage}
                            active
                            onClick={() => handlePageChange(currentPage)}
                        >
                            {currentPage}
                        </Pagination.Item>
                        {currentPage <= totalPages - 1 && <Pagination.Item
                            key={currentPage + 1}
                            onClick={() => handlePageChange(currentPage + 1)}
                        >
                            {currentPage + 1}
                        </Pagination.Item>}
                        {currentPage <= totalPages - 2 && <Pagination.Item
                            key={currentPage + 2}
                            onClick={() => handlePageChange(currentPage + 2)}
                        >
                            {currentPage + 2}
                        </Pagination.Item>}
                        <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
                        <Pagination.Last onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} />
                    </Pagination>
                </div>}
            </Container>
            {show && selectedPet &&
                <CustomModal title={selectedPet.name}>
                    <PetDetailCard petId={selectedPet.id} deceased={deceased} updateList={() => setRevision(value => value + 1)} />
                </CustomModal>
            }
        </>
    )
}

export default Pets;