export function petAge(born: string) {
    if (!born) return "Sin informar"
    const birth = new Date(born)
    if (Number.isNaN(birth.getTime())) return "Sin informar"
    const today = new Date()
    let years = today.getFullYear() - birth.getUTCFullYear()
    if (today.getMonth() < birth.getUTCMonth() ||
        (today.getMonth() === birth.getUTCMonth() && today.getDate() < birth.getUTCDate())) {
        years--
    }
    return years === 1 ? "1 año" : `${years} años`
}
