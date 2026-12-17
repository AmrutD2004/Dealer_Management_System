import { Request, Response } from "express";
import { prisma } from "../../prisma/lib/prisma";
import { UploadedFile } from "express-fileupload";
import * as XLSX from 'xlsx'
import { Prisma } from "../../generated/prisma/client";
const handlePrismaError = (err: any): string => {

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {

            case "P2002":
                return "This record already exists.";

            case "P2014":
                return "The operation cannot be completed because of a related record.";

            case "P2003":
                return "Invalid reference provided. Please check your input.";

            case "P2025":
                return "The requested record was not found.";

            default:
                return "Unable to process your request. Please try again.";
        }
    }

    if (err instanceof Prisma.PrismaClientValidationError) {
        return "Invalid or incomplete data provided. Please check your input.";

    }

    return "Something went wrong on our server. Please try again later.";
};
export const createEmployeeDesignation = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    const { code, name, description, isMechanic } = req.body
    if (!code || !name || !description) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        })
    }
    try {
        //Checking is designation is exist in tenant 
        const checkIsDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                tenantId_code: {
                    code: code,
                    tenantId: tenantId
                }
            }
        })
        if (checkIsDesignationExists) {
            return res.status(409).json({
                success: false,
                message: `Designation ${name} having code ${code} is already exists.`
            })
        }
        const data = await prisma.employeeDesignation.create({
            data: {
                tenantId: Number(tenantId),
                code: code,
                name: name,
                description: description,
                isMechanic: isMechanic,
                isActive: true
            }
        })
        return res.status(201).json({
            success: true,
            message: `Designation ${data.name} with code ${data.code} is created`
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: handlePrismaError(err)
        })
    }
}


export const getAllEmployeeDesignation = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { skip, take } = req.query;
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    try {
        const totalDesignations = await prisma.employeeDesignation.count({
            where: {
                tenantId: Number(tenantId)
            }
        })
        let tenantDesignations
        if (skip || take) {
            tenantDesignations = await prisma.employeeDesignation.findMany({
                skip: Number(skip),
                take: Number(take),
                where: {
                    tenantId: Number(tenantId)
                }
            })
        } else {
            tenantDesignations = await prisma.employeeDesignation.findMany({
                where: {
                    tenantId: Number(tenantId)
                }
            })
        }

        return res.status(200).json({
            success: true,
            data: tenantDesignations,
            count: totalDesignations
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: handlePrismaError(err)
        })
    }
}

export const getEmployeeDesignationDetails = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        return res.status(302).json({
            success: true,
            data: isDesignationExists
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: handlePrismaError(err)
        })
    }
}

export const updateDesignation = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    const { code, name, description, isMechanic } = req.body
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    if (!code || !name || !description) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        const data = await prisma.employeeDesignation.update({
            data: {
                code: code,
                name: name,
                description: description,
                isMechanic: isMechanic
            },
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            }
        })

        return res.status(200).json({
            success: true,
            message: `${data.name} details are updated`
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: handlePrismaError(err)
        })
    }
}


export const deactivateTenantDesignation = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            },
            include: {
                tenant: true
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        const data = await prisma.employeeDesignation.update({
            data: {
                isActive: false
            },
            where: { id: Number(designationId), tenantId: Number(tenantId) }
        })
        return res.status(200).json({
            success: true,
            message: `Designation ${data.name} of tenant ${isDesignationExists.tenant.tenantName} is deactivated`
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Server error : ${error}`
        })
    }

}

export const activateTenantDesignation = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            },
            include: {
                tenant: true
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        const data = await prisma.employeeDesignation.update({
            data: {
                isActive: true
            },
            where: { id: Number(designationId), tenantId: Number(tenantId) }
        })
        return res.status(200).json({
            success: true,
            message: `Designation ${data.name} of tenant ${isDesignationExists.tenant.tenantName} is activated`
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Server error : ${error}`
        })
    }

}

export const mechanicAssign = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            },
            include: {
                tenant: true
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        const data = await prisma.employeeDesignation.update({
            data: {
                isMechanic: true
            },
            where: { id: Number(designationId), tenantId: Number(tenantId) }
        })
        return res.status(200).json({
            success: true,
            message: `Designation ${data.name} of tenant ${isDesignationExists.tenant.tenantName} is mechanic now`
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Server error : ${error}`
        })
    }

}

export const mechanicUnassign = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    const { designationId } = req.params;
    if (!designationId) {
        return res.status(404).json({
            success: false,
            message: 'designation id required'
        })
    }
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    try {
        const isDesignationExists = await prisma.employeeDesignation.findUnique({
            where: {
                id: Number(designationId),
                tenantId: Number(tenantId)
            },
            include: {
                tenant: true
            }
        })
        if (!isDesignationExists) {
            return res.status(404).json({
                success: false,
                message: 'Designation not exists'
            })
        }
        const data = await prisma.employeeDesignation.update({
            data: {
                isMechanic: false
            },
            where: { id: Number(designationId), tenantId: Number(tenantId) }
        })
        return res.status(200).json({
            success: true,
            message: `Designation ${data.name} of tenant ${isDesignationExists.tenant.tenantName} is not a mechanic now`
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Server error : ${error}`
        })
    }

}


export const createEmployeeDesignationWithExcel = async (req: Request, res: Response) => {
    const { id, tenantId } = req.user!
    if (!id || !tenantId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized login again'
        })
    }
    const designationExcelFile = req.files?.file as UploadedFile | null;
    if (!designationExcelFile) {
        return res.status(400).json({ error: 'No file uploaded under field "file"' });
    }
    try {
        const readedFile = XLSX.read(designationExcelFile.data, { type: 'buffer' })
        const sheetName = readedFile.SheetNames[0]
        const sheet = readedFile.Sheets[sheetName]
        const sheetData = XLSX.utils.sheet_to_json(sheet)
        const designationCodes = sheetData.map(
            (item: any) =>  (item["Designation_Code"] ?? "").trim()
        )
        const checkIsDesignationExists = await prisma.employeeDesignation.findMany({
            where: {

                code: {
                    in: designationCodes
                },
                tenantId: tenantId
            },
            select: {
                code: true
            }
        })
        if (checkIsDesignationExists.length > 0) {
            return res.status(409).json({
                success: false,
                message: `Designations code is already exists.`,
                exsistingDesignation: checkIsDesignationExists
            })
        }
        const data = await prisma.employeeDesignation.createMany({
            data: sheetData.map((designation: any) => ({
                tenantId: Number(tenantId),
                code: designation.Designation_Code,
                name: designation.Designation_Name,
                description: designation.Description,
                isMechanic: Boolean(designation.Is_Mechanic),
                isActive: designation.Is_Active ?  Boolean(designation.Is_Active) : true
            }))
        })
        return res.status(201).json({
            success: true,
            message: 'Excel Data Successfully Added'
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: handlePrismaError(err)
        })
    }

}