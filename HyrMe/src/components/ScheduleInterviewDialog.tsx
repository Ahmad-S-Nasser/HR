import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar, Loader2, Plus, X } from 'lucide-react';
import { interviewsApi } from '@/services/api/interviewsApi';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isValidEmail, cn } from '@/lib/utils';

interface ScheduleInterviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
}

interface Interviewer {
    name: string;
    role: string;
    email: string;
}

interface ScheduleInterviewFormData {
    title: string;
    type: string;
    round: string;
    scheduledDate: string;
    duration: number;
    preparationNotes: string;
    enableWebcamMonitoring: boolean;
    requireIdVerification: boolean;
}

const ScheduleInterviewDialog: React.FC<ScheduleInterviewDialogProps> = ({
    open,
    onOpenChange,
    candidateId,
    candidateName,
    jobId,
    jobTitle
}) => {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState<ScheduleInterviewFormData>({
        title: `${jobTitle} - Interview with ${candidateName}`,
        type: '0', // Technical
        round: '0', // First
        scheduledDate: '',
        duration: 60,
        preparationNotes: '',
        enableWebcamMonitoring: true,
        requireIdVerification: false,
    });

    const [interviewers, setInterviewers] = useState<Interviewer[]>([
        { name: '', role: '', email: '' }
    ]);
    const [validationErrors, setValidationErrors] = useState<{ interviewers: { [key: number]: string } }>({ interviewers: {} });

    const createInterviewMutation = useMutation({
        mutationFn: async (data: ScheduleInterviewFormData) => {
            const payload = {
                title: data.title,
                jobId: jobId,
                candidateId: candidateId,
                type: parseInt(data.type),
                round: parseInt(data.round),
                scheduledDate: data.scheduledDate,
                duration: data.duration,
                preparationNotes: data.preparationNotes || '',
                enableWebcamMonitoring: data.enableWebcamMonitoring,
                requireIdVerification: data.requireIdVerification,
                interviewers: interviewers.filter(i => i.name && i.email)
            };

            return await interviewsApi.scheduleInterview(payload);
        },
        onSuccess: (result) => {
            if (result.isSuccess) {
                toast.success('Interview scheduled successfully!');
                queryClient.invalidateQueries({ queryKey: ['candidateDetails', candidateId] });
                queryClient.invalidateQueries({ queryKey: ['interviews'] });
                onOpenChange(false);
                resetForm();
            } else {
                toast.error(result.errors?.join(', ') || 'Failed to schedule interview');
            }
        },
        onError: (error: unknown) => {
            toast.error((error as Error).message || 'Failed to schedule interview');
        }
    });

    const resetForm = () => {
        setFormData({
            title: `${jobTitle} - Interview with ${candidateName}`,
            type: '0',
            round: '0',
            scheduledDate: '',
            duration: 60,
            preparationNotes: '',
            enableWebcamMonitoring: true,
            requireIdVerification: false,
        });
        setInterviewers([{ name: '', role: '', email: '' }]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.scheduledDate) {
            toast.error('Please select a date and time');
            return;
        }

        const ivErrors: { [key: number]: string } = {};
        interviewers.forEach((interviewer, index) => {
            if (interviewer.email && !isValidEmail(interviewer.email)) {
                ivErrors[index] = "Invalid email";
            }
        });

        if (Object.keys(ivErrors).length > 0) {
            setValidationErrors({ interviewers: ivErrors });
            toast.error('Please fix the invalid interviewer emails.');
            return;
        }
        setValidationErrors({ interviewers: {} });

        createInterviewMutation.mutate(formData);
    };

    const addInterviewer = () => {
        setInterviewers([...interviewers, { name: '', role: '', email: '' }]);
    };

    const removeInterviewer = (index: number) => {
        setInterviewers(interviewers.filter((_, i) => i !== index));
    };

    const updateInterviewer = (index: number, field: keyof Interviewer, value: string) => {
        const updated = [...interviewers];
        updated[index][field] = value;
        setInterviewers(updated);
        if (field === 'email' && validationErrors.interviewers[index]) {
            setValidationErrors(prev => {
                const newIvErrors = { ...prev.interviewers };
                delete newIvErrors[index];
                return { ...prev, interviewers: newIvErrors };
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-2">
                        <Calendar className="h-6 w-6" />
                        Schedule Interview
                    </DialogTitle>
                    <DialogDescription>
                        Schedule an interview for {candidateName}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Interview Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Interview Title</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g., Technical Interview - Round 1"
                            required
                        />
                    </div>

                    {/* Type and Round */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="type">Interview Type</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(value) => setFormData({ ...formData, type: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">Technical</SelectItem>
                                    <SelectItem value="1">HR</SelectItem>
                                    <SelectItem value="2">Behavioral</SelectItem>
                                    <SelectItem value="3">Final</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="round">Interview Round</Label>
                            <Select
                                value={formData.round}
                                onValueChange={(value) => setFormData({ ...formData, round: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">First</SelectItem>
                                    <SelectItem value="1">Second</SelectItem>
                                    <SelectItem value="2">Third</SelectItem>
                                    <SelectItem value="3">Final</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Date and Duration */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="scheduledDate">Scheduled Date & Time</Label>
                            <Input
                                id="scheduledDate"
                                type="datetime-local"
                                value={formData.scheduledDate}
                                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration">Duration (minutes)</Label>
                            <Input
                                id="duration"
                                type="number"
                                min="15"
                                step="15"
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                                required
                            />
                        </div>
                    </div>

                    {/* Interviewers */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label>Interviewers</Label>
                            <Button type="button" variant="outline" size="sm" onClick={addInterviewer}>
                                <Plus className="h-4 w-4 mr-1" />
                                Add Interviewer
                            </Button>
                        </div>

                        {interviewers.map((interviewer, index) => (
                            <div key={index} className="flex gap-2 items-start border p-3 rounded-lg">
                                <div className="flex-1 grid grid-cols-3 gap-2">
                                    <Input
                                        placeholder="Name"
                                        value={interviewer.name}
                                        onChange={(e) => updateInterviewer(index, 'name', e.target.value)}
                                    />
                                    <Input
                                        placeholder="Role"
                                        value={interviewer.role}
                                        onChange={(e) => updateInterviewer(index, 'role', e.target.value)}
                                    />
                                    <div className="space-y-1">
                                        <Input
                                            type="email"
                                            placeholder="Email"
                                            className={cn(validationErrors.interviewers[index] && "border-destructive focus-visible:ring-destructive")}
                                            value={interviewer.email}
                                            onChange={(e) => updateInterviewer(index, 'email', e.target.value)}
                                        />
                                        {validationErrors.interviewers[index] && <p className="text-[10px] text-destructive">{validationErrors.interviewers[index]}</p>}
                                    </div>
                                </div>
                                {interviewers.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeInterviewer(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Preparation Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Preparation Notes</Label>
                        <Textarea
                            id="notes"
                            value={formData.preparationNotes}
                            onChange={(e) => setFormData({ ...formData, preparationNotes: e.target.value })}
                            placeholder="Add any notes or instructions for the candidate..."
                            rows={3}
                        />
                    </div>

                    {/* Monitoring Options */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="webcam">Enable Webcam Monitoring</Label>
                                <p className="text-sm text-muted-foreground">
                                    Monitor candidate during video interview
                                </p>
                            </div>
                            <Switch
                                id="webcam"
                                checked={formData.enableWebcamMonitoring}
                                onCheckedChange={(checked) =>
                                    setFormData({ ...formData, enableWebcamMonitoring: checked })
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="idVerification">Require ID Verification</Label>
                                <p className="text-sm text-muted-foreground">
                                    Candidate must verify their identity
                                </p>
                            </div>
                            <Switch
                                id="idVerification"
                                checked={formData.requireIdVerification}
                                onCheckedChange={(checked) =>
                                    setFormData({ ...formData, requireIdVerification: checked })
                                }
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 justify-end pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={createInterviewMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="bg-gradient-primary"
                            disabled={createInterviewMutation.isPending}
                        >
                            {createInterviewMutation.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Scheduling...
                                </>
                            ) : (
                                <>
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Schedule Interview
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ScheduleInterviewDialog;
