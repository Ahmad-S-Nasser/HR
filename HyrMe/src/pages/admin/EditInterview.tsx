import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewsApi } from '@/services/api/interviewsApi';
import {
    InterviewVM,
    UpdateInterviewRequest,
    InterviewType,
    InterviewRound,
    InterviewerDto
} from '@/services/api/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Loader2, Plus, Trash2 } from 'lucide-react';

const EditInterview: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const [formData, setFormData] = useState<UpdateInterviewRequest>({
        id: '',
        title: '',
        jobId: '',
        candidateId: '',
        type: InterviewType.Online,
        round: InterviewRound.Technical,
        scheduledDate: '',
        duration: 60,
        preparationNotes: '',
        interviewGuideUrl: '',
        enableWebcamMonitoring: false,
        requireIdVerification: false,
        interviewers: []
    });

    useEffect(() => {
        if (id) {
            fetchInterview(id);
        }
    }, [id]);

    const fetchInterview = async (interviewId: string) => {
        try {
            setLoading(true);
            const result = await interviewsApi.getInterview(interviewId);
            if (result.isSuccess && result.data) {
                const interview = result.data;
                setFormData({
                    id: interview.id,
                    title: interview.title,
                    jobId: interview.jobId,
                    candidateId: interview.candidateId,
                    type: interview.type as InterviewType,
                    round: interview.round as InterviewRound,
                    scheduledDate: interview.scheduledDate,
                    duration: interview.duration,
                    preparationNotes: interview.preparationNotes,
                    interviewGuideUrl: interview.interviewGuideUrl,
                    enableWebcamMonitoring: interview.enableWebcamMonitoring,
                    requireIdVerification: interview.requireIdVerification,
                    interviewers: interview.interviewers
                });
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch interview details",
                    variant: "destructive"
                });
                navigate('/admin/interviews');
            }
        } catch (error) {
            console.error("Error fetching interview:", error);
            toast({
                title: "Error",
                description: "An unexpected error occurred",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (name: string, checked: boolean) => {
        setFormData(prev => ({ ...prev, [name]: checked }));
    };

    const handleInterviewerChange = (index: number, field: keyof InterviewerDto, value: string) => {
        const updatedInterviewers = [...formData.interviewers];
        updatedInterviewers[index] = { ...updatedInterviewers[index], [field]: value };
        setFormData(prev => ({ ...prev, interviewers: updatedInterviewers }));
    };

    const addInterviewer = () => {
        setFormData(prev => ({
            ...prev,
            interviewers: [...prev.interviewers, { name: '', role: '', email: '' }]
        }));
    };

    const removeInterviewer = (index: number) => {
        setFormData(prev => ({
            ...prev,
            interviewers: prev.interviewers.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);

            const submitData = new FormData();
            submitData.append('id', formData.id);
            submitData.append('title', formData.title);
            submitData.append('jobId', formData.jobId);
            submitData.append('candidateId', formData.candidateId);
            submitData.append('type', formData.type);
            submitData.append('round', formData.round);
            submitData.append('scheduledDate', formData.scheduledDate);
            submitData.append('duration', formData.duration.toString());
            submitData.append('preparationNotes', formData.preparationNotes || '');
            submitData.append('interviewGuideUrl', formData.interviewGuideUrl || '');
            submitData.append('enableWebcamMonitoring', String(formData.enableWebcamMonitoring));
            submitData.append('requireIdVerification', String(formData.requireIdVerification));

            if (file) {
                submitData.append('file', file);
            }

            formData.interviewers.forEach((interviewer, index) => {
                submitData.append(`interviewers[${index}].name`, interviewer.name);
                submitData.append(`interviewers[${index}].role`, interviewer.role);
                submitData.append(`interviewers[${index}].email`, interviewer.email);
            });

            const result = await interviewsApi.updateInterview(submitData);
            if (result.isSuccess) {
                toast({
                    title: "Success",
                    description: "Interview updated successfully",
                });
                navigate(`/admin/interviews/${id}/view`);
            } else {
                toast({
                    title: "Error",
                    description: result.errors?.[0] || "Failed to update interview",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Error updating interview:", error);
            toast({
                title: "Error",
                description: "An unexpected error occurred",
                variant: "destructive"
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(`/admin/interviews/${id}/view`)}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Edit Interview</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Basic Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Interview Title</Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="type">Type</Label>
                                        <Select
                                            value={formData.type}
                                            onValueChange={(value) => handleSelectChange('type', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.values(InterviewType).map((type) => (
                                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="round">Round</Label>
                                        <Select
                                            value={formData.round}
                                            onValueChange={(value) => handleSelectChange('round', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select round" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.values(InterviewRound).map((round) => (
                                                    <SelectItem key={round} value={round}>{round}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="scheduledDate">Date & Time</Label>
                                        <Input
                                            id="scheduledDate"
                                            name="scheduledDate"
                                            type="datetime-local"
                                            value={formData.scheduledDate}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="duration">Duration (minutes)</Label>
                                        <Input
                                            id="duration"
                                            name="duration"
                                            type="number"
                                            min="15"
                                            step="15"
                                            value={formData.duration}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Additional Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="preparationNotes">Preparation Notes</Label>
                                    <Textarea
                                        id="preparationNotes"
                                        name="preparationNotes"
                                        value={formData.preparationNotes || ''}
                                        onChange={handleInputChange}
                                        rows={4}
                                    />
                                </div>

                                <Label htmlFor="interviewGuideUrl">Interview Guide</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="interviewGuideUrl"
                                        type="file"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files.length > 0) {
                                                setFile(e.target.files[0]);
                                            }
                                        }}
                                    />
                                    {formData.interviewGuideUrl && !file && (
                                        <a href={formData.interviewGuideUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline whitespace-nowrap">
                                            Current File
                                        </a>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2 pt-2">
                                    <Checkbox
                                        id="enableWebcamMonitoring"
                                        checked={formData.enableWebcamMonitoring}
                                        onCheckedChange={(checked) => handleCheckboxChange('enableWebcamMonitoring', checked as boolean)}
                                    />
                                    <Label htmlFor="enableWebcamMonitoring">Enable Webcam Monitoring</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="requireIdVerification"
                                        checked={formData.requireIdVerification}
                                        onCheckedChange={(checked) => handleCheckboxChange('requireIdVerification', checked as boolean)}
                                    />
                                    <Label htmlFor="requireIdVerification">Require ID Verification</Label>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle>Interviewers</CardTitle>
                                <Button type="button" variant="outline" size="sm" onClick={addInterviewer}>
                                    <Plus className="h-4 w-4 mr-1" /> Add
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-4">
                                {formData.interviewers.map((interviewer, index) => (
                                    <div key={index} className="space-y-3 p-3 bg-muted/50 rounded-lg relative group">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute top-1 right-1 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => removeInterviewer(index)}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Name</Label>
                                            <Input
                                                value={interviewer.name}
                                                onChange={(e) => handleInterviewerChange(index, 'name', e.target.value)}
                                                className="h-8"
                                                placeholder="Interviewer Name"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Role</Label>
                                            <Input
                                                value={interviewer.role}
                                                onChange={(e) => handleInterviewerChange(index, 'role', e.target.value)}
                                                className="h-8"
                                                placeholder="Role (e.g. HR Manager)"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Email</Label>
                                            <Input
                                                value={interviewer.email}
                                                onChange={(e) => handleInterviewerChange(index, 'email', e.target.value)}
                                                className="h-8"
                                                type="email"
                                                placeholder="email@company.com"
                                                required
                                            />
                                        </div>
                                    </div>
                                ))}
                                {formData.interviewers.length === 0 && (
                                    <div className="text-center py-4 text-sm text-muted-foreground">
                                        No interviewers added yet.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Button type="button" variant="outline" onClick={() => navigate(`/admin/interviews/${id}/view`)}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default EditInterview;
