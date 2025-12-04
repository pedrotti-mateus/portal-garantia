import { read, utils } from 'xlsx';

export const parseCustomerExcel = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target.result;
                const workbook = read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const jsonData = utils.sheet_to_json(sheet);

                // Map excel columns to our data structure
                // Expected columns: Tipo; Razão Social/Nome; CNPJ/CPF; Telefone
                const customers = jsonData.map(row => ({
                    type: row['Tipo'] || 'PF',
                    name: row['Razão Social/Nome'] || row['Nome'] || '',
                    doc: row['CNPJ/CPF'] || row['CPF'] || row['CNPJ'] || '',
                    phone: row['Telefone'] || ''
                })).filter(c => c.name && c.doc); // Filter out empty rows

                resolve(customers);
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};
