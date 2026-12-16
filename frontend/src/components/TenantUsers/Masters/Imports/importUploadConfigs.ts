import { importBranchExcel, importBrandExcel, importDesignationExcel, importHSNExcel, importLabourExcel, importPartCategoryExcel, importPartsAndFitmentUsingExcel } from '@/api/endpoints'
import dayjs from 'dayjs'
import { carBodyTypeOptions } from '../../../ModelMaster/bodyTypeOptions'
import { fuelTypeOptions, transmissionOptions } from '../../../VariantMaster/variantOptions'
import type { ImportExcelUploadConfig } from './ImportExcelUploadModal'

const parseNumber = (value: string) => Number(value.trim().replace(/,/g, ''))

const parseBoolean = (value: string) => {
    const normalized = value.trim().toLowerCase()
    return ['true', 'yes', 'y', '1', 'active'].includes(normalized)
}

const normalizeOptionKey = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]/g, '')

const parseImportDate = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return ''
    const parsed = dayjs(trimmed)
    return parsed.isValid() ? parsed.format('YYYY-MM-DD') : null
}

const resolveOptionValue = (
    options: { value: string; label: string }[],
    value: string
) => {
    const key = normalizeOptionKey(value)
    return options.find(
        (option) => normalizeOptionKey(option.value) === key || normalizeOptionKey(option.label) === key
    )?.value
}

export const hsnImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'HSN',
    templateFileName: 'hsn-import-template.xlsx',
    description:
        'Upload an Excel file to import HSN codes in bulk using the HSN import API. If any HSN code already exists in the master, none of the rows are imported.',
    columns: [
        {
            key: 'hsnCode',
            header: 'HSN_code',
            label: 'HSN Code',
            required: true,
            aliases: ['hsn', 'hsncode'],
            example: '8708',
        },
        {
            key: 'description',
            header: 'HSN_desc',
            label: 'Description',
            aliases: ['hsndesc', 'hsndescription', 'description'],
            example: 'Motor vehicle parts and accessories',
        },
        {
            key: 'taxRate',
            header: 'TAX_rate',
            label: 'Tax Rate (%)',
            required: true,
            aliases: ['taxrate', 'gst'],
            example: '18',
        },
        {
            key: 'isActive',
            header: 'Is_Active',
            label: 'Is Active',
            aliases: ['isactive', 'active'],
            example: 'Yes',
        },
    ],
    validateRows: (rows) => {
        const seen = new Map<string, number>()
        const errors: string[] = []

        rows.forEach((row, index) => {
            const hsnCode = row.hsnCode.trim()
            if (!hsnCode) return

            const key = hsnCode.toLowerCase()
            const firstRow = seen.get(key)
            if (firstRow !== undefined) {
                errors.push(`Row ${index + 2}: duplicate HSN code "${hsnCode}" (already used in row ${firstRow})`)
                return
            }
            seen.set(key, index + 2)
        })

        return errors
    },
    mapRow: (row) => {
        const hsnCode = row.hsnCode.trim()
        if (!hsnCode) return { error: 'HSN code is required' }

        const rawTaxRate = row.taxRate.trim()
        if (!rawTaxRate) return { error: 'Tax rate is required' }

        const taxRate = parseNumber(rawTaxRate)
        if (!Number.isFinite(taxRate)) return { error: 'Tax rate must be a valid number' }
        if (taxRate < 0 || taxRate > 100) return { error: 'Tax rate must be between 0 and 100' }

        return {
            row: {
                HSN_code: hsnCode,
                HSN_desc: row.description.trim() || null,
                TAX_rate: taxRate,
                Is_Active: row.isActive.trim() ? parseBoolean(row.isActive) : true,
            },
        }
    },
    importFile: (file) => importHSNExcel(file),
}


export const labourImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Labour',
    templateFileName: 'labour-import-template.xlsx',
    description: 'Upload an Excel file to import labour records in bulk using the labour import API.',
    rawUpload: true,
    columns: [
        { key: 'labourCode', header: 'Labour_Code', label: 'Labour Code', required: true, aliases: ['labourcode', 'code'], example: 'LAB001' },
        { key: 'labourName', header: 'Labour_Name', label: 'Labour Name', required: true, aliases: ['labourname', 'name'], example: 'Engine Oil Replacement' },
        { key: 'labourDescription', header: 'Labour_Description', label: 'Description', aliases: ['description', 'labourdescription'], example: 'Labour description' },
        { key: 'rate', header: 'Rate', label: 'Rate', required: true, aliases: ['labourrate'], example: '500' },
        { key: 'standardHours', header: 'Standard_Hours', label: 'Standard Hours', required: true, aliases: ['standardhours', 'hours'], example: '1.5' },
        { key: 'isActive', header: 'Is_Active', label: 'Is Active', aliases: ['isactive', 'active'], example: 'TRUE' },
    ],
    importFile: (file) => importLabourExcel(file),
}

export const designationImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Designation',
    templateFileName: 'designation-import-template.xlsx',
    description: 'Upload an Excel file to import designation records in bulk using the designation import API.',
    rawUpload: true,
    columns: [
        { key: 'code', header: 'Designation_Code', label: 'Designation Code', required: true, aliases: ['code', 'designationcode'], example: 'SRV001' },
        { key: 'name', header: 'Designation_Name', label: 'Designation Name', required: true, aliases: ['name', 'designationname'], example: 'Senior Technician' },
        { key: 'description', header: 'Description', label: 'Description', required: true, aliases: ['designationdescription'], example: 'Role responsibilities' },
        { key: 'isMechanic', header: 'Is_Mechanic', label: 'Is Mechanic', aliases: ['ismechanic', 'mechanic'], example: 'FALSE' },
        { key: 'isActive', header: 'Is_Active', label: 'Is Active', aliases: ['isactive', 'active'], example: 'TRUE' },
    ],
    importFile: (file) => importDesignationExcel(file),
}

export const partCategoryImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Part Category',
    templateFileName: 'part-category-import-template.xlsx',
    description: 'Upload an Excel file to import part category records in bulk using the part category import API.',
    rawUpload: true,
    columns: [
        { key: 'code', header: 'Code', label: 'Category Code', required: true, aliases: ['categorycode', 'partcategorycode'], example: 'PC001' },
        { key: 'name', header: 'Name', label: 'Category Name', required: true, aliases: ['categoryname', 'partcategoryname'], example: 'Engine Parts' },
    ],
    importFile: (file) => importPartCategoryExcel(file),
}

export const branchImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Branch',
    templateFileName: 'branch-import-template.xlsx',
    description: 'Upload an Excel file to import branch records in bulk using the branch import API.',
    rawUpload: true,
    columns: [
        { key: 'branchName', header: 'Branch_Name', label: 'Branch Name', required: true, aliases: ['branchname', 'name'], example: 'Pune Branch' },
        { key: 'email', header: 'Branch_Email', label: 'Email', aliases: ['branchemail', 'email'], example: 'branch@redogroup.com' },
        { key: 'phone', header: 'Branch_Phone', label: 'Phone', aliases: ['branchphone', 'phone'], example: '+91 00000 00000' },
        { key: 'address1', header: 'Branch_Address', label: 'Address Line 1', aliases: ['branchaddress', 'address', 'address1'], example: 'Address Line 1' },
        { key: 'address2', header: 'Branch_Address2', label: 'Address Line 2', aliases: ['branchaddress2', 'address2'], example: 'Address Line 2' },
        { key: 'locality', header: 'Branch_Locality', label: 'Locality', aliases: ['branchlocality', 'locality'], example: 'Locality' },
        { key: 'city', header: 'Branch_City', label: 'City', aliases: ['branchcity', 'city'], example: 'Pune' },
        { key: 'state', header: 'Branch_State', label: 'State', aliases: ['branchstate', 'state'], example: 'Maharashtra' },
        { key: 'country', header: 'Branch_Country', label: 'Country', aliases: ['branchcountry', 'country'], example: 'India' },
        { key: 'pincode', header: 'Branch_Pincode', label: 'Pincode', aliases: ['branchpincode', 'pincode', 'pin'], example: '411001' },
    ],
    importFile: (file) => importBranchExcel(file),
}

export const partMasterImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Part',
    templateFileName: 'part-master-import-template.xlsx',
    description: 'Upload an Excel file to import parts and fitment in bulk using the part master import API.',
    rawUpload: true,
    columns: [
        { key: 'partNo', header: 'Part_No', label: 'Part Number', required: true, aliases: ['partno', 'partnumber'], example: 'P-10001' },
        { key: 'partDescription', header: 'Part_Description', label: 'Part Description', required: true, aliases: ['partdescription', 'description'], example: 'Brake Pad Set' },
        { key: 'partCategory', header: 'Part_Categories', label: 'Part Category', required: true, aliases: ['partcategory', 'partcategories', 'category'], example: 'Engine Parts' },
        { key: 'hsnCode', header: 'HSN', label: 'HSN Code', required: true, aliases: ['hsncode', 'hsn_code'], example: '8708' },
        { key: 'sellingPrice', header: 'Selling_Price', label: 'Selling Price', required: true, aliases: ['sellingprice'], example: '1500.00' },
        { key: 'landingPrice', header: 'Landing_Price', label: 'Landing Price', required: true, aliases: ['landingprice'], example: '1200.00' },
        { key: 'taxRate', header: 'Tax_Rate', label: 'Tax Rate', aliases: ['taxrate', 'gst'], example: '18' },
        { key: 'unitOfMeasure', header: 'Unit_Of_Measure', label: 'Unit of Measure', required: true, aliases: ['unitofmeasure', 'uom', 'unit'], example: 'PCS' },
        { key: 'reorderLevel', header: 'Reorder_Level', label: 'Reorder Level', aliases: ['reorderlevel'], example: '10' },
        { key: 'isFastMoving', header: 'Is_FastMoving', label: 'Fast Moving', aliases: ['isfastmoving', 'fastmoving'], example: 'FALSE' },
        { key: 'validFrom', header: 'Valid_From', label: 'Valid From', aliases: ['validfrom'], example: '2024-01-01' },
        { key: 'validTo', header: 'Valid_To', label: 'Valid To', aliases: ['validto'], example: '2025-12-31' },
        { key: 'brand', header: 'Brands', label: 'Brand', required: true, aliases: ['brand', 'brandname'], example: 'Maruti Suzuki' },
        { key: 'model', header: 'Models', label: 'Model', required: true, aliases: ['model', 'modelname'], example: 'Swift' },
        { key: 'variant', header: 'Variants', label: 'Variant', aliases: ['variant', 'variantname'], example: 'VXi' },
        { key: 'isOem', header: 'OEM', label: 'OEM', aliases: ['isoem', 'is_oem'], example: 'Yes' },
        { key: 'position', header: 'Position', label: 'Position', aliases: ['fitmentposition'], example: 'Front' },
        { key: 'quantity', header: 'Quantity', label: 'Quantity', required: true, aliases: ['qty'], example: '1' },
        { key: 'fitmentValidFrom', header: 'Fitment_ValidFrom', label: 'Fitment Valid From', aliases: ['fitmentvalidfrom', 'fitment_valid_from'], example: '2024-01-01' },
        { key: 'fitmentValidTo', header: 'Fitment_ValidTo', label: 'Fitment Valid To', aliases: ['fitmentvalidto', 'fitment_valid_to'], example: '2025-12-31' },
    ],
    importFile: (file) => importPartsAndFitmentUsingExcel(file),
}
export const brandImportConfig: ImportExcelUploadConfig = {
    entityLabel: 'Brand, Model and Variant',
    templateFileName: 'brand-model-variant-import-template.xlsx',
    description:
        'Upload an Excel file to import brands, models and variants in bulk using the brand import API. Each row represents one variant, and brands/models are created automatically when new.',
    columns: [
        {
            key: 'brandName',
            header: 'Brand_Names',
            label: 'Brand Name',
            required: true,
            aliases: ['brandnames', 'brand', 'brandname'],
            example: 'Maruti Suzuki',
        },
        {
            key: 'brandCode',
            header: 'Brand_Codes',
            label: 'Brand Code',
            required: true,
            aliases: ['brandcodes', 'brandcode'],
            example: 'MARUTI',
        },
        {
            key: 'modelName',
            header: 'Model_Names',
            label: 'Model Name',
            required: true,
            aliases: ['modelnames', 'model', 'modelname'],
            example: 'Swift',
        },
        {
            key: 'modelCode',
            header: 'Model_Codes',
            label: 'Model Code',
            required: true,
            aliases: ['modelcodes', 'modelcode'],
            example: 'SWIFT01',
        },
        {
            key: 'bodyType',
            header: 'Body_Type',
            label: 'Body Type',
            required: true,
            aliases: ['bodytype'],
            example: 'HATCHBACK',
        },
        {
            key: 'variantName',
            header: 'Variant_Names',
            label: 'Variant Name',
            required: true,
            aliases: ['variantnames', 'variant', 'variantname'],
            example: 'VXi',
        },
        {
            key: 'variantCode',
            header: 'Variant_Codes',
            label: 'Variant Code',
            required: true,
            aliases: ['variantcodes', 'variantcode'],
            example: 'VXI01',
        },
        {
            key: 'fuelType',
            header: 'Fuel_Type',
            label: 'Fuel Type',
            required: true,
            aliases: ['fueltype', 'fuel'],
            example: 'Petrol',
        },
        {
            key: 'transmissionType',
            header: 'Transmission_Type',
            label: 'Transmission Type',
            required: true,
            aliases: ['transmissiontype', 'transmission'],
            example: 'Manual',
        },
        {
            key: 'productionFrom',
            header: 'Production_From',
            label: 'Production From',
            required: true,
            aliases: ['productionfrom'],
            example: '2024-01-01',
        },
        {
            key: 'productionTo',
            header: 'Production_To',
            label: 'Production To',
            aliases: ['productionto'],
            example: '2025-12-31',
        },
        {
            key: 'isActive',
            header: 'Is_Active',
            label: 'Is Active',
            aliases: ['isactive', 'active'],
            example: 'Yes',
        },
    ],
    mapRow: (row) => {
        const brandName = row.brandName.trim()
        const brandCode = row.brandCode.trim()
        const modelName = row.modelName.trim()
        const modelCode = row.modelCode.trim()
        const variantName = row.variantName.trim()
        const variantCode = row.variantCode.trim()

        if (!brandName) return { error: 'Brand name is required' }
        if (!brandCode) return { error: 'Brand code is required' }
        if (!modelName) return { error: 'Model name is required' }
        if (!modelCode) return { error: 'Model code is required' }
        if (!variantName) return { error: 'Variant name is required' }
        if (!variantCode) return { error: 'Variant code is required' }

        const bodyType = resolveOptionValue(carBodyTypeOptions, row.bodyType)
        if (!bodyType) {
            return {
                error: `Invalid body type "${row.bodyType}". Use one of: ${carBodyTypeOptions
                    .map((option) => option.value)
                    .join(', ')}`,
            }
        }

        const fuelType = resolveOptionValue(fuelTypeOptions, row.fuelType)
        if (!fuelType) {
            return {
                error: `Invalid fuel type "${row.fuelType}". Use one of: ${fuelTypeOptions
                    .map((option) => option.value)
                    .join(', ')}`,
            }
        }

        const transmissionType = resolveOptionValue(transmissionOptions, row.transmissionType)
        if (!transmissionType) {
            return {
                error: `Invalid transmission type "${row.transmissionType}". Use one of: ${transmissionOptions
                    .map((option) => option.value)
                    .join(', ')}`,
            }
        }

        const productionFrom = parseImportDate(row.productionFrom)
        if (!productionFrom) return { error: 'Production From must be a valid date' }

        const productionTo = parseImportDate(row.productionTo)
        if (productionTo === null) return { error: 'Production To must be a valid date' }
        if (productionTo && dayjs(productionTo).isBefore(dayjs(productionFrom), 'day')) {
            return { error: 'Production To cannot be before Production From' }
        }

        return {
            row: {
                Brand_Names: brandName,
                Brand_Codes: brandCode,
                Model_Names: modelName,
                Model_Codes: modelCode,
                Body_Type: bodyType,
                Variant_Names: variantName,
                Variant_Codes: variantCode,
                Fuel_Type: fuelType,
                Transmission_Type: transmissionType,
                Production_From: productionFrom,
                Production_To: productionTo,
                Is_Active: row.isActive.trim() ? parseBoolean(row.isActive) : true,
            },
        }
    },
    importFile: (file) => importBrandExcel(file),
}
