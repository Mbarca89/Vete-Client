import { Col, Form } from "react-bootstrap"
import type { ChangeEventHandler } from "react"

type Props = {
    value: string
    onChange: ChangeEventHandler<HTMLSelectElement>
    disabled?: boolean
}

export default function NeuteredSelect({ value, onChange, disabled }: Props) {
    return (
        <Form.Group as={Col} xs={12} md={6} controlId="neutered">
            <Form.Label>Castración</Form.Label>
            <Form.Select name="neutered" value={value} onChange={onChange} disabled={disabled}>
                <option value="" disabled>Sin informar</option>
                <option value="true">Sí</option>
                <option value="false">No</option>
            </Form.Select>
        </Form.Group>
    )
}
